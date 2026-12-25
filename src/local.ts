import { homedir } from 'node:os';
import { join } from 'node:path';

import { serveStdio } from '@modelcontextprotocol/server/stdio';

import { readReference, saveOutcome } from './files';
import { OpenRouterClient } from './openrouter';
import { createServer } from './server';

/** The same tools, run on the user's computer: OpenRouter is called from their own connection. */
const directory = process.env.IMAGE_OUTPUT_DIR || join(homedir(), 'Pictures', 'image-maker');
// The plugin passes its own setting, empty when the user left it out: cloud sessions set OPENROUTER_API_KEY instead.
// Without either the server still starts, and each call explains what is missing.
const apiKey = process.env.IMAGE_MAKER_API_KEY || process.env.OPENROUTER_API_KEY || '';
const client = new OpenRouterClient(apiKey, process.env.OPENROUTER_BASE_URL);

serveStdio(() => createServer({ client, readReference, render: outcome => saveOutcome(outcome, directory) }));
