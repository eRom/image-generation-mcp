/**
 * What each model accepts, transcribed from skills/references/*.md.
 * Requests are checked here because OpenRouter silently ignores some unsupported
 * parameters (the caller would pay for the wrong image) and answers 400 to others.
 */

export const MODEL_IDS = [
  'google/gemini-nano-banana-3',
  'openai/gpt-image-2.6-sunburst',
  'openai/gpt-image-2.6-flare',
  'microsoft/mai-image-2.7',
  'black-forest-labs/flux-3-1-image',
  'bytedance-seed/seedream-5-5',
  'meta/muse-image-2',
] as const;
export type ModelId = (typeof MODEL_IDS)[number];

export const DEFAULT_MODEL: ModelId = 'google/gemini-nano-banana-3';
export const MAX_IMAGES = 4;

export const RESOLUTIONS = ['512', '768', '1K', '1.5K', '2K', '2.5K', '3.5K', '4K', '8K'] as const;
export const QUALITIES = ['auto', 'low', 'medium', 'high', 'xhigh', 'max'] as const;
export const BACKGROUNDS = ['auto', 'opaque', 'transparent'] as const;
export const FORMATS = ['png', 'jpeg', 'webp'] as const;

interface Capabilities {
  aspectRatios: readonly string[];
  resolutions: readonly string[];
  qualities: readonly string[];
  backgrounds: readonly string[];
  formats: readonly string[];
  /** False when the output is always PNG and `output_format` must not be sent. */
  sendsFormat: boolean;
  /** True when OpenRouter ignores `resolution` and wants `size` in pixels. */
  sizeInPixels: boolean;
  /** Images one upstream call can return; more means several calls. */
  maxPerCall: number;
  maxReferences: number;
}

const GPT_IMAGE: Capabilities = {
  aspectRatios: ['1:1', '3:2', '2:3', '4:3', '3:4', '16:9', '9:16', '21:9', '4:5', '5:4', '2:1', '1:2', '3:1', '1:3', 'auto'],
  resolutions: ['1K', '2K', '4K'],
  qualities: QUALITIES,
  backgrounds: BACKGROUNDS,
  formats: FORMATS,
  sendsFormat: true,
  sizeInPixels: true,
  maxPerCall: 10,
  maxReferences: 16,
};

export const MODELS: Record<ModelId, Capabilities> = {
  'openai/gpt-image-2.6-sunburst': GPT_IMAGE,
  'openai/gpt-image-2.6-flare': GPT_IMAGE,
  'google/gemini-nano-banana-3': {
    aspectRatios: ['1:1', '1:4', '1:8', '2:3', '3:2', '3:4', '4:1', '4:3', '4:5', '5:4', '8:1', '9:16', '16:9', '21:9'],
    resolutions: ['1K', '2K', '4K', '8K'],
    qualities: [],
    backgrounds: BACKGROUNDS,
    formats: ['png'],
    sendsFormat: false,
    sizeInPixels: false,
    maxPerCall: 1,
    maxReferences: 14,
  },
  'microsoft/mai-image-2.7': {
    aspectRatios: ['1:1', '4:3', '3:4', '16:9', '9:16', '3:2', '2:3', 'auto'],
    resolutions: [],
    qualities: [],
    backgrounds: ['opaque', 'transparent'],
    formats: ['png'],
    sendsFormat: false,
    sizeInPixels: false,
    maxPerCall: 1,
    maxReferences: 5,
  },
  'black-forest-labs/flux-3-1-image': {
    aspectRatios: ['21:9', '2:1', '16:9', '3:2', '7:5', '4:3', '5:4', '1:1', '4:5', '3:4', '5:7', '2:3', '9:16', '1:2', '9:21', 'auto'],
    resolutions: ['1K', '1.5K', '2K', '2.5K', '3.5K', '4K'],
    qualities: ['low', 'high'],
    backgrounds: [],
    formats: ['jpeg', 'png'],
    sendsFormat: true,
    sizeInPixels: false,
    maxPerCall: 1,
    maxReferences: 10,
  },
  'bytedance-seed/seedream-5-5': {
    aspectRatios: ['1:1', '1:2', '2:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '9:19.5', '19.5:9', '9:20', '20:9', '9:21', '21:9', 'auto'],
    resolutions: ['1K', '1.5K', '2K'],
    qualities: [],
    backgrounds: BACKGROUNDS,
    formats: ['png', 'jpeg'],
    sendsFormat: true,
    sizeInPixels: false,
    maxPerCall: 1,
    maxReferences: 10,
  },
  'meta/muse-image-2': {
    aspectRatios: ['1:1', '1:2', '1:3', '1:4', '2:1', '2:3', '3:1', '2.35:1', '3:2', '3:4', '4:1', '4:3', '4:5', '5:2', '5:4', '5:7', '7:5', '9:16', '16:9', '9:19.5', '19.5:9', '9:20', '20:9', '9:21', '21:9'],
    resolutions: ['512', '768', '1K', '1.5K', '2K', '2.5K', '3.5K', '4K'],
    qualities: [],
    backgrounds: [],
    formats: FORMATS,
    sendsFormat: true,
    sizeInPixels: false,
    maxPerCall: 10,
    maxReferences: 10,
  },
};

export interface GenerateInput {
  prompt: string;
  model: ModelId;
  reference_image_urls?: string[];
  aspect_ratio?: string;
  resolution?: string;
  quality?: string;
  background?: string;
  output_format?: string;
  n: number;
}

export type ImageRequest = { model: ModelId; prompt: string } & Record<string, unknown>;

/** A request the caller can fix; the message says how. */
export class InvalidRequestError extends Error {}

/** Turns one tool call into the OpenRouter request bodies that produce `n` images. */
export function buildRequests(input: GenerateInput): ImageRequest[] {
  const caps = MODELS[input.model];
  const references = input.reference_image_urls ?? [];
  if (references.length > caps.maxReferences) {
    throw new InvalidRequestError(`${input.model} accepts at most ${caps.maxReferences} reference images, got ${references.length}.`);
  }
  // "auto" is what these models do when the parameter is absent.
  const aspectRatio = supported(input, 'aspect_ratio', caps.aspectRatios, true);
  const background = supported(input, 'background', caps.backgrounds, true);
  const quality = supported(input, 'quality', caps.qualities, true);
  const resolution = supported(input, 'resolution', caps.resolutions);
  const format = supported(input, 'output_format', caps.formats);
  if (background === 'transparent' && format === 'jpeg') {
    throw new InvalidRequestError('JPEG has no transparency. Use output_format "png" with background "transparent".');
  }

  const request: ImageRequest = { model: input.model, prompt: input.prompt };
  if (references.length > 0) {
    request.input_references = references.map(url => ({ type: 'image_url', image_url: { url } }));
  }
  if (caps.sizeInPixels && (resolution === '2K' || resolution === '4K')) {
    if (!aspectRatio || aspectRatio === 'auto') {
      throw new InvalidRequestError(`${input.model} needs an explicit aspect_ratio when resolution is ${resolution}.`);
    }
    request.size = pixelSize(aspectRatio, resolution === '2K' ? 2048 : 3840);
  } else {
    if (aspectRatio) request.aspect_ratio = aspectRatio;
    if (resolution && !caps.sizeInPixels) request.resolution = resolution;
  }
  if (quality) request.quality = quality;
  if (background) request.background = background;
  if (format && caps.sendsFormat) request.output_format = format;

  if (caps.maxPerCall >= input.n) return [input.n > 1 ? { ...request, n: input.n } : request];
  return Array.from({ length: input.n }, () => request);
}

function supported(
  input: GenerateInput,
  name: 'aspect_ratio' | 'background' | 'quality' | 'resolution' | 'output_format',
  allowed: readonly string[],
  autoIsDefault = false,
): string | undefined {
  const value = input[name];
  if (value === undefined || allowed.includes(value)) return value;
  if (autoIsDefault && value === 'auto') return undefined;
  throw new InvalidRequestError(
    allowed.length === 0
      ? `${input.model} has no ${name} setting. Remove it or pick another model.`
      : `${input.model} does not support ${name} "${value}". Supported: ${allowed.join(', ')}.`,
  );
}

/** GPT Image sizes: multiples of 16, ratio at most 3:1, at most 8,294,400 pixels. */
export function pixelSize(aspectRatio: string, longEdge: number): string {
  const [w = 1, h = 1] = aspectRatio.split(':').map(Number);
  const ratio = Math.max(w, h) / Math.min(w, h);
  let long = longEdge;
  let short = 0;
  do {
    // Rounding the short edge up keeps 3:1 within the ratio limit.
    short = Math.ceil(long / ratio / 16) * 16;
    if (long * short <= 8_294_400) break;
    long -= 16;
  } while (long > 0);
  return w >= h ? `${long}x${short}` : `${short}x${long}`;
}
