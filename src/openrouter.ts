import type { ImageRequest } from './models';

export interface ImageJob {
  id: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  urls?: string[];
  expires_at?: number;
  usage?: { cost?: number };
  error?: unknown;
}

export interface SyncImages {
  data: { url?: string; b64_json?: string }[];
  expires_at?: number;
  usage?: { cost?: number };
}

export class OpenRouterError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const HINTS: Record<number, string> = {
  401: 'The OpenRouter API key sent by this connector is missing or invalid.',
  402: 'The balance may still be positive: OpenRouter holds the estimated cost of each request against part of it. Wait for running images to finish, try a cheaper model, or check https://openrouter.ai/credits',
  403: 'The OpenRouter API key is disabled or has reached its spending limit.',
  429: 'OpenRouter is rate limiting this key. Wait a moment before retrying.',
};

export class OpenRouterClient {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl = 'https://openrouter.ai/api/v1',
  ) {}

  /** Never retried: a repeated submission would be billed twice. */
  submitJob(request: ImageRequest): Promise<ImageJob> {
    return this.call<ImageJob>('/images/jobs', request);
  }

  /** `undefined` when OpenRouter does not know the job, or no longer keeps it. */
  async getJob(id: string): Promise<ImageJob | undefined> {
    try {
      return await this.call<ImageJob>(`/images/jobs/${encodeURIComponent(id)}`);
    } catch (error) {
      if (error instanceof OpenRouterError && error.status === 404) return undefined;
      throw error;
    }
  }

  /** The blocking endpoint, the only one open to accounts where OpenRouter cannot store images. */
  generate(request: ImageRequest): Promise<SyncImages> {
    return this.call<SyncImages>('/images', { ...request, response_format: 'url' });
  }

  /** The user who created the key: it stays the same when they replace the key. */
  async keyOwner(): Promise<string | undefined> {
    const { data } = await this.call<{ data: { creator_user_id?: string | null } }>('/key');
    return data.creator_user_id ?? undefined;
  }

  private async call<T>(path: string, body?: unknown): Promise<T> {
    const response = await fetch(this.baseUrl + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'X-Title': 'image-generation-mcp',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.ok) return (await response.json()) as T;
    const text = await response.text();
    throw new OpenRouterError(response.status, [errorMessage(text) || `HTTP ${response.status}`, HINTS[response.status]].filter(Boolean).join(' - '));
  }
}

/** Reads a message out of OpenRouter's error envelope, a plain string, or an unexpected body. */
export function errorMessage(value: unknown): string {
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value);
      if (parsed && typeof parsed === 'object') return errorMessage(parsed);
    } catch {}
    return value.slice(0, 500);
  }
  if (value && typeof value === 'object') {
    if ('error' in value) return errorMessage(value.error);
    if ('message' in value) return errorMessage(value.message);
  }
  return '';
}
