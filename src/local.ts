import { homedir } from 'node:os';
import { join } from 'node:path';

import { serveStdio } from '@modelcontextprotocol/server/stdio';

import { readReference, saveOutcome } from './files';
import { OpenRouterClient } from './openrouter';
import { createServer } from './server';

/** The same tools, run on the user's computer: OpenRouter is called from their own connection. */
const directory = process.env.IMAGE_OUTPUT_DIR || join(homedir(), 'Pictures', 'image-artist');
// Without a key the server still starts, and each call explains what is missing.
const client = new OpenRouterClient(process.env.OPENROUTER_API_KEY ?? '', process.env.OPENROUTER_BASE_URL);

serveStdio(() => createServer({ client, readReference, render: outcome => saveOutcome(outcome, directory) }));
