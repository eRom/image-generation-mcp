import * as z from 'zod/v4';

import type { ImageRequest } from './models';
import { errorMessage, type OpenRouterClient, OpenRouterError } from './openrouter';

export type OutputMode = 'image' | 'url';

/**
 * One tool call in flight. It is serialized into the task id, so the server stores
 * nothing: OpenRouter keeps the jobs for 24 hours and only shows them to the key
 * that created them, which is also what keeps one caller out of another's tasks.
 */
export interface Batch {
  createdAt: number;
  output: OutputMode;
  requested: number;
  jobIds: string[];
}

export interface GeneratedImage {
  /** The same each time the result is read, unlike the signed URL. */
  id?: string;
  url?: string;
  /** Set only when OpenRouter could not issue a URL. */
  base64?: string;
}

export interface Outcome {
  output: OutputMode;
  requested: number;
  images: GeneratedImage[];
  expiresAt?: number;
  cost?: number;
  errors: string[];
}

export type BatchState = { done: false; finished: number; total: number } | { done: true; outcome: Outcome };

const encodedBatch = z.tuple([
  z.number(),
  z.enum(['image', 'url']),
  z.number().int().min(1).max(4),
  // The ids end up in a URL path: nothing that could leave it.
  z.array(z.string().regex(/^[\w-]{1,128}$/)).min(1).max(4),
]);

export function encodeTaskId(batch: Batch): string {
  const fields = encodedBatch.parse([batch.createdAt, batch.output, batch.requested, batch.jobIds]);
  return Buffer.from(JSON.stringify(fields)).toString('base64url');
}

export function decodeTaskId(taskId: string): Batch | undefined {
  try {
    const [createdAt, output, requested, jobIds] = encodedBatch.parse(JSON.parse(Buffer.from(taskId, 'base64url').toString()));
    return { createdAt, output, requested, jobIds };
  } catch {
    return undefined;
  }
}

/** Starts the work: background jobs when the account allows them, the blocking endpoint otherwise. */
export async function start(client: OpenRouterClient, requests: ImageRequest[], requested: number, output: OutputMode): Promise<Batch | Outcome> {
  // Jobs refuse large inline images, so these would be uploaded twice.
  if (requests.some(hasInlineImage)) return generateNow(client, requests, requested, output);

  const settled = await Promise.allSettled(requests.map(request => client.submitJob(request)));
  const jobIds = settled.flatMap(result => (result.status === 'fulfilled' ? [result.value.id] : []));
  if (jobIds.length > 0) return { createdAt: Date.now(), output, requested, jobIds };

  const { reason } = settled[0] as PromiseRejectedResult;
  // Jobs answer 400 to accounts with zero data retention or without stored image URLs.
  // A request that is invalid for another reason gets its own 400 below, at no cost.
  if (!(reason instanceof OpenRouterError && reason.status === 400)) throw reason;
  return generateNow(client, requests, requested, output);
}

function hasInlineImage(request: ImageRequest): boolean {
  const references = (request.input_references ?? []) as { image_url: { url: string } }[];
  return references.some(({ image_url }) => image_url.url.startsWith('data:'));
}

async function generateNow(client: OpenRouterClient, requests: ImageRequest[], requested: number, output: OutputMode): Promise<Outcome> {
  const settled = await Promise.allSettled(requests.map(request => client.generate(request)));
  const responses = settled.flatMap(result => (result.status === 'fulfilled' ? [result.value] : []));
  return {
    output,
    requested,
    images: responses.flatMap(({ data }) => data.map(({ url, b64_json }) => (url ? { url } : { base64: b64_json }))),
    expiresAt: earliest(responses),
    cost: totalCost(responses),
    errors: settled.flatMap(result => (result.status === 'rejected' ? [errorText(result.reason)] : [])),
  };
}

/** `undefined` when OpenRouter knows none of the jobs any more. */
export async function check(client: OpenRouterClient, batch: Batch): Promise<BatchState | undefined> {
  const jobs = await Promise.all(batch.jobIds.map(id => client.getJob(id)));
  if (jobs.every(job => job === undefined)) return undefined;
  const isFinished = (job: (typeof jobs)[number]) => job === undefined || job.status === 'completed' || job.status === 'failed';
  const finished = jobs.filter(isFinished).length;
  if (finished < jobs.length) return { done: false, finished, total: jobs.length };

  const completed = jobs.flatMap(job => (job?.status === 'completed' ? [job] : []));
  return {
    done: true,
    outcome: {
      output: batch.output,
      requested: batch.requested,
      images: completed.flatMap(job => (job.urls ?? []).map((url, index) => ({ id: `${job.id}-${index + 1}`, url }))),
      expiresAt: earliest(completed),
      cost: totalCost(completed),
      errors: jobs.flatMap(job =>
        job === undefined ? ['The result is no longer available.'] : job.status === 'failed' ? [errorMessage(job.error) || 'Generation failed.'] : [],
      ),
    },
  };
}

export function errorText(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  // fetch only says "fetch failed": the reason, such as a blocked host, is in the cause.
  return error.cause instanceof Error && error.cause.message ? `${error.message}: ${error.cause.message}` : error.message;
}

function earliest(items: { expires_at?: number }[]): number | undefined {
  const values = items.flatMap(item => item.expires_at ?? []);
  return values.length > 0 ? Math.min(...values) : undefined;
}

function totalCost(items: { usage?: { cost?: number } }[]): number | undefined {
  const values = items.flatMap(item => item.usage?.cost ?? []);
  return values.length > 0 ? values.reduce((sum, value) => sum + value, 0) : undefined;
}
