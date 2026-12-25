import { createMcpHandler } from '@modelcontextprotocol/server';

import { OpenRouterClient } from './openrouter';
import { renderOutcome } from './render';
import { createServer } from './server';

export interface Env {
  IMAGES: ImagesBinding;
  /** Tests and local development only. */
  OPENROUTER_BASE_URL?: string;
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/mcp') {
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
    const handler = createMcpHandler(() => createServer({ client, render: outcome => renderOutcome(outcome, env.IMAGES) }), { responseMode: 'sse' });
    return handler.fetch(request);
  },
} satisfies ExportedHandler<Env>;

function readApiKey(headers: Headers): string | undefined {
  const value = headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? headers.get('x-api-key');
  return value?.trim() || undefined;
}
