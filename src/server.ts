import { type CallToolResult, McpServer, type ServerContext } from '@modelcontextprotocol/server';
import { declaresTasksExtension, TasksExtension } from '@modelcontextprotocol/server/ext/tasks';
import * as z from 'zod/v4';

import { type Batch, check, decodeTaskId, encodeTaskId, errorText, type Outcome, type OutputMode, start } from './batch';
import { BACKGROUNDS, buildRequests, DEFAULT_MODEL, FORMATS, type GenerateInput, MAX_IMAGES, MODEL_IDS, QUALITIES, RESOLUTIONS } from './models';
import type { Drops } from './drops';
import type { OpenRouterClient } from './openrouter';
import { toolError } from './render';
import { OpenRouterTaskStore } from './tasks';

/** Claude gives up on a tool call after 240 seconds; answer before that. */
const DEFAULT_WAIT_MS = 200_000;

const REMOTE_INTRO = `Generate or edit images from a text prompt and optional reference image URLs. Returns full-size download links that expire after 24 hours, plus inline previews unless output is "url".

To edit an image, pass its URL in reference_image_urls and describe the change. The links returned here work as references, so results can be refined step by step.`;

const PHOTOS_INTRO = `

A photo attached to the conversation cannot be passed here, even though you can see it. Call request_photos so the user can hand it over.`;

const LOCAL_INTRO = `Generate or edit images from a text prompt and optional reference images. Saves the full-size files on this computer and returns their paths: open them to see the result.

To edit an image, pass its path or URL in reference_images and describe the change. The files saved here work as references, so results can be refined step by step.`;

const MODEL_GUIDE = `
Models:
- google/gemini-nano-banana-3 (default): best all-rounder, up to 8K, real transparency, ~$0.03
- openai/gpt-image-2.6-sunburst: dense layouts and long or precise text, slow (~35 s), ~$0.05-0.21
- openai/gpt-image-2.6-flare: same controls as Sunburst, ~4x faster
- microsoft/mai-image-2.7: precise edits that keep the rest of the image intact, ~$0.035
- black-forest-labs/flux-3-1-image: fastest (~6 s), up to 4K, from ~$0.015
- bytedance-seed/seedream-5-5: transparent stickers and multi-reference edits, ~$0.02-0.08
- meta/muse-image-2: cheapest, $0.01 at any size, good for drafts and variations

Each image is billed to the user's OpenRouter account. n above 1 needs a client that supports MCP Tasks.`;

const generateFields = {
  prompt: z.string().trim().min(1).describe('What to create, or what to change in the reference images'),
  model: z.enum(MODEL_IDS).default(DEFAULT_MODEL),
  aspect_ratio: z
    .string()
    .regex(/^(auto|\d+(\.\d+)?:\d+(\.\d+)?)$/)
    .optional()
    .describe('Such as 1:1, 3:2, 2:3, 4:3, 3:4, 16:9, 9:16 (all models) or 21:9 (all but MAI)'),
  resolution: z.enum(RESOLUTIONS).optional().describe('1K and 2K work on every model except MAI, which has no such setting. 4K: not Seedream. 8K: Nano Banana only'),
  quality: z.enum(QUALITIES).optional().describe('GPT Image: any value. FLUX: low (fast) or high. Not available on other models'),
  background: z.enum(BACKGROUNDS).optional().describe('transparent is not available on FLUX and Muse'),
  output_format: z.enum(FORMATS).optional().describe('Nano Banana and MAI always return PNG'),
  n: z.number().int().min(1).max(MAX_IMAGES).default(1).describe('Number of variations. Above 1 only when the client supports MCP Tasks'),
};

const REFERENCE_LIMITS = 'Maximum per model: GPT Image 16, Nano Banana 14, MAI 5, others 10';

const remoteInput = z.object({
  ...generateFields,
  reference_image_urls: z
    .array(z.url({ protocol: /^https$/ }))
    .max(16)
    .optional()
    .describe(`Public HTTPS URLs of images to edit or draw from. ${REFERENCE_LIMITS}`),
  output: z.enum(['image', 'url']).default('image').describe('image: inline previews and links. url: links only'),
});

const localInput = z.object({
  ...generateFields,
  reference_images: z
    .array(z.string().min(1))
    .max(16)
    .optional()
    .describe(`Absolute paths or public HTTPS URLs of images to edit or draw from. ${REFERENCE_LIMITS}`),
});

export interface ServerDeps {
  client: OpenRouterClient;
  render: (outcome: Outcome) => Promise<CallToolResult>;
  /** Set when the server runs on the user's computer: turns a path or URL into what OpenRouter accepts. */
  readReference?: (reference: string) => Promise<string>;
  /** Set when the server keeps photos for a while: lets `owner` hand over photos on a web page. */
  photos?: { drops: Drops; owner: string };
  waitMs?: number;
}

export function createServer({ client, render, readReference, photos, waitMs = DEFAULT_WAIT_MS }: ServerDeps): McpServer {
  const tasks = new TasksExtension(new OpenRouterTaskStore(client, render));
  const server = new McpServer({ name: 'image-generation', title: 'Image Generation', version: '0.1.0' }, { extensions: [tasks] });

  const generateTool = {
    title: 'Generate or edit images',
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  };
  if (readReference) {
    server.registerTool(
      'generate_image',
      { ...generateTool, description: `${LOCAL_INTRO}\n${MODEL_GUIDE}`, inputSchema: localInput },
      ({ reference_images = [], ...input }, ctx) =>
        generate(async () => ({ ...input, reference_image_urls: await Promise.all(reference_images.map(readReference)) }), input.n, 'url', ctx),
    );
  } else {
    server.registerTool(
      'generate_image',
      { ...generateTool, description: `${REMOTE_INTRO}${photos ? PHOTOS_INTRO : ''}\n${MODEL_GUIDE}`, inputSchema: remoteInput },
      ({ output, ...input }, ctx) =>
        generate(async () => ({ ...input, reference_image_urls: await expandDrops(input.reference_image_urls) }), input.n, output, ctx),
    );
  }

  async function expandDrops(urls: string[] = []): Promise<string[]> {
    return photos ? photos.drops.expand(urls) : urls;
  }

  if (photos) {
    server.registerTool(
      'request_photos',
      {
        title: 'Ask the user for photos',
        description:
          'Get a private page where the user adds one or more of their own photos, to edit them or use them as references with generate_image. Needed for any image attached to the conversation: attachments never reach this server. Free. Not needed for images that already have a public URL, including the links generate_image returns.',
        inputSchema: z.object({}),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
      },
      async (): Promise<CallToolResult> => {
        try {
          if ((await client.keyOwner()) !== photos.owner) return toolError('Only the owner of this server can add photos. Use images that have a public URL.');
          const { pageUrl, referenceUrl } = await photos.drops.create();
          const text = [
            `Give the user this link: ${pageUrl}`,
            'They add their photos there within 15 minutes, then come back and say so. End your turn and wait for them.',
            `Then call generate_image with reference_image_urls ["${referenceUrl}"]. That one URL stands for every photo on the page, in the order they were added.`,
            'The photos are deleted within 2 hours. Do not show the second URL to the user.',
          ].join('\n');
          return { content: [{ type: 'text', text }] };
        } catch (error) {
          return toolError(errorText(error));
        }
      },
    );
  }

  async function generate(readInput: () => Promise<GenerateInput>, n: number, output: OutputMode, ctx: ServerContext): Promise<CallToolResult> {
    const canUseTask = declaresTasksExtension(ctx);
    if (n > 1 && !canUseTask) {
      return toolError('This client does not support MCP Tasks here, so only n=1 is available. Call the tool again with n=1, once per image.');
    }
    try {
      const started = await start(client, buildRequests(await readInput()), n, output);
      if ('images' in started) return await render(started);
      if (canUseTask) return await tasks.create(ctx, { context: { batch: started } });
      return await waitForResult(started, ctx);
    } catch (error) {
      return toolError(errorText(error));
    }
  }

  server.registerTool(
    'get_image_result',
    {
      title: 'Get an image result',
      description:
        'Fetch the result of an earlier generate_image call by its task id, when that call reported it was still running or its result was lost. Never starts or bills a generation. Works for 24 hours.',
      inputSchema: z.object({ task_id: z.string().min(1).max(1024) }),
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ task_id }, ctx): Promise<CallToolResult> => {
      const batch = decodeTaskId(task_id);
      if (!batch) return toolError('This is not a task id from generate_image.');
      try {
        return await waitForResult(batch, ctx);
      } catch (error) {
        return toolError(errorText(error));
      }
    },
  );

  async function waitForResult(batch: Batch, ctx: ServerContext): Promise<CallToolResult> {
    const deadline = Date.now() + waitMs;
    // A Worker on the free plan may make 50 outgoing requests per call; previews need a few.
    let checksLeft = Math.floor(40 / batch.jobIds.length);
    for (let delay = 2000; ; delay = Math.min(delay + 1000, 8000)) {
      const state = await check(client, batch);
      if (!state) return toolError('OpenRouter no longer has this result. Results are kept for 24 hours.');
      if (state.done) return render(state.outcome);
      if (--checksLeft === 0 || Date.now() + delay > deadline) {
        const taskId = encodeTaskId(batch);
        return { content: [{ type: 'text', text: `Still generating. Do not start again: call get_image_result with task_id "${taskId}" to collect the image.` }] };
      }
      await sleep(delay, ctx.mcpReq.signal);
    }
  }

  return server;
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new Error('Request cancelled.'));
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error('Request cancelled.'));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal.addEventListener('abort', onAbort, { once: true });
  });
}
