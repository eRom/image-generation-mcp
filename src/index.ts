import { createMcpHandler } from '@modelcontextprotocol/server';

import { Drops } from './drops';
import { OpenRouterClient } from './openrouter';
import { renderOutcome } from './render';
import { createServer } from './server';

export interface Env {
  IMAGES: ImagesBinding;
  /** Holds the photos added on the /drop page. */
  DROPS: R2Bucket;
  /** The OpenRouter user who may add photos. Without it, nobody can. */
  DROP_OWNER?: string;
  /** Tests and local development only. */
  OPENROUTER_BASE_URL?: string;
}

export default {
  async fetch(request, env) {
    const { origin, pathname } = new URL(request.url);
    const drops = new Drops(env.DROPS, env.IMAGES, origin);
    const dropResponse = await drops.handle(request);
    if (dropResponse) return dropResponse;
    if (pathname !== '/mcp') {
      return new Response('Image Generation MCP server. Connect to /mcp.\n', { status: 404 });
    }
    // The caller's own OpenRouter key is the only credential: this server holds none.
    const apiKey = readApiKey(request.headers);
    if (!apiKey) {
      return Response.json(
        { error: 'Send your OpenRouter API key in the Authorization header (Bearer sk-or-...).' },
        { status: 401, headers: { 'WWW-Authenticate': 'Bearer' } },
      );
    }
    const client = new OpenRouterClient(apiKey, env.OPENROUTER_BASE_URL);
    // SSE sends headers and keep-alives at once, so clients don't time out while an image is made.
    const handler = createMcpHandler(
      () => createServer({ client, render: outcome => renderOutcome(outcome, env.IMAGES), photos: env.DROP_OWNER ? { drops, owner: env.DROP_OWNER } : undefined }),
      { responseMode: 'sse' },
    );
    return handler.fetch(request);
  },
  async scheduled(_event, env) {
    await new Drops(env.DROPS, env.IMAGES, '').clean();
  },
} satisfies ExportedHandler<Env>;

function readApiKey(headers: Headers): string | undefined {
  const value = headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? headers.get('x-api-key');
  return value?.trim() || undefined;
}
