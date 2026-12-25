import type { CallToolResult, ImageContent } from '@modelcontextprotocol/server';

import type { GeneratedImage, Outcome } from './batch';

/** Claude caps a tool result at about 150,000 characters; the rest is left for the text. */
const INLINE_BUDGET = 130_000;
const PREVIEW_STEPS = [
  { edge: 1024, quality: 82 },
  { edge: 1024, quality: 65 },
  { edge: 768, quality: 65 },
  { edge: 512, quality: 60 },
  { edge: 384, quality: 50 },
];

export function toolError(message: string): CallToolResult {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

export function missing({ images, requested, errors }: Outcome): string[] {
  if (images.length >= requested) return [];
  return [`Only ${images.length} of ${requested} images could be generated. ${[...new Set(errors)].join(' ')}`.trim()];
}

export function costLine({ cost }: Outcome): string[] {
  return cost === undefined ? [] : [`Cost: $${Number(cost.toFixed(4))}`];
}

export function nothingGenerated({ errors }: Outcome): CallToolResult {
  return toolError(`No image was generated. ${[...new Set(errors)].join(' ') || 'OpenRouter returned an empty result.'}`);
}

export async function renderOutcome(outcome: Outcome, imagesBinding: ImagesBinding): Promise<CallToolResult> {
  const { images } = outcome;
  if (images.length === 0) return nothingGenerated(outcome);

  const lines = missing(outcome);
  if (images.some(image => image.url)) {
    const expiry = outcome.expiresAt ? `until ${new Date(outcome.expiresAt * 1000).toISOString()}` : 'for up to 24 hours';
    lines.push(`Full-size download links, valid ${expiry}. Anyone with a link can open it.`);
    images.forEach((image, index) => image.url && lines.push(`${index + 1}. ${image.url}`));
  }
  if (images.some(image => !image.url)) {
    lines.push('OpenRouter issued no download link (zero data retention or image storage disabled on the account), so only the inline version exists.');
  }

  const inline = images.filter(image => outcome.output === 'image' || !image.url);
  const shown: ImageContent[] = [];
  // One at a time: a single 8K original can take 20 MB of the Worker's 128 MB.
  for (const image of inline) {
    const block = await preview(image, imagesBinding, INLINE_BUDGET / inline.length);
    if (block) shown.push(block);
  }
  if (shown.length > 0) lines.push('The images below are reduced WebP previews.');
  if (shown.length < inline.length) lines.push(`${inline.length - shown.length} preview(s) could not be produced.`);
  lines.push(...costLine(outcome));

  return { content: [{ type: 'text', text: lines.join('\n') }, ...shown] };
}

/** Best effort: a missing preview must never hide an image that was paid for. */
async function preview(image: GeneratedImage, binding: ImagesBinding, maxCharacters: number): Promise<ImageContent | undefined> {
  try {
    const source = await load(image);
    for (const { edge, quality } of PREVIEW_STEPS) {
      const result = await binding
        .input(source.stream())
        .transform({ width: edge, height: edge, fit: 'scale-down' })
        .output({ format: 'image/webp', quality });
      const data = Buffer.from(await result.response().arrayBuffer()).toString('base64');
      if (data.length <= maxCharacters) return { type: 'image', data, mimeType: 'image/webp' };
    }
  } catch (error) {
    console.error('Preview failed', error instanceof Error ? error.name : 'unknown error');
  }
  return undefined;
}

export async function load(image: GeneratedImage): Promise<Blob> {
  if (!image.url) return new Blob([Buffer.from(image.base64 ?? '', 'base64')]);
  const response = await fetch(image.url);
  if (!response.ok) throw new Error(`Download failed with HTTP ${response.status}`);
  return response.blob();
}
