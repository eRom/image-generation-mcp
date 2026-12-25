import { execFileSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import { createServer as createHttpServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(100, 7)]);
const text = (result: any): string => result.content[0].text;

let http: Server;
let base: string;
let submissions: { path?: string; key?: string; body: any }[];
let folder: string;
let client: Client;

beforeAll(async () => {
  execFileSync('npm', ['run', '-s', 'build:local'], { stdio: 'ignore' });
  http = createHttpServer(async (request, response) => {
    if (request.url === '/file') return response.end(PNG);
    response.setHeader('content-type', 'application/json');
    if (request.method === 'POST') {
      const chunks: Buffer[] = [];
      for await (const chunk of request) chunks.push(chunk as Buffer);
      const body = Buffer.concat(chunks);
      submissions.push({ path: request.url, key: request.headers.authorization, body: JSON.parse(body.toString()) });
      if (request.url === '/images/jobs' && body.length > 1_000_000) {
        response.statusCode = 400;
        return response.end(JSON.stringify({ error: { message: 'Input image too large' } }));
      }
      if (request.url === '/images') return response.end(JSON.stringify({ data: [{ url: `${base}/file` }], usage: { cost: 0.01 } }));
      response.statusCode = 202;
      return response.end(JSON.stringify({ id: 'job-1', status: 'pending' }));
    }
    response.end(JSON.stringify({ id: 'job-1', status: 'completed', urls: [`${base}/file`], usage: { cost: 0.01 } }));
  });
  await new Promise<void>(resolve => http.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(http.address() as AddressInfo).port}`;
});
afterAll(() => http.close());

async function connect(keys: Record<string, string>) {
  client = new Client({ name: 'test', version: '1' });
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ['plugin/server/image-maker.mjs'],
      env: { ...keys, OPENROUTER_BASE_URL: base, IMAGE_OUTPUT_DIR: join(folder, 'out') },
    }),
  );
}

beforeEach(async () => {
  submissions = [];
  folder = await mkdtemp(join(tmpdir(), 'image-maker-'));
  await connect({ OPENROUTER_API_KEY: 'sk-or-test' });
  return () => client.close();
});

const generate = (args: Record<string, unknown> = {}) =>
  client.callTool({ name: 'generate_image', arguments: { prompt: 'a red panda', model: 'meta/muse-image-2', ...args } });

it('saves the original and does not duplicate it when the result is read again', async () => {
  const path = join(folder, 'out', 'job-1-1.png');
  expect(text(await generate())).toBe(`Saved: ${path}\nCost: $0.01`);
  expect(await readFile(path)).toEqual(PNG);
  expect(submissions[0]).toMatchObject({ key: 'Bearer sk-or-test', body: { model: 'meta/muse-image-2' } });
  await generate();
  expect(await readdir(join(folder, 'out'))).toEqual(['job-1-1.png']);
});

it('sends a local image as a reference', async () => {
  const source = join(folder, 'photo.png');
  await writeFile(source, PNG);
  await generate({ reference_images: [source] });
  expect(submissions.map(({ path }) => path)).toEqual(['/images/jobs']);
  expect(submissions[0]?.body.input_references[0].image_url.url).toBe(`data:image/png;base64,${PNG.toString('base64')}`);
});

it('sends a local image again without a job when it is too large for one', async () => {
  const source = join(folder, 'photo.png');
  await writeFile(source, Buffer.concat([PNG, Buffer.alloc(1_000_000)]));
  expect(text(await generate({ reference_images: [source] }))).toMatch(/^Saved: .+\.png\nCost/);
  expect(submissions.map(({ path }) => path)).toEqual(['/images/jobs', '/images']);
});

it('never sends a file that is not an image, nor spends anything on it', async () => {
  const secret = join(folder, 'secret.png');
  await writeFile(secret, 'password');
  const result = await generate({ reference_images: [secret] });
  expect(result.isError).toBe(true);
  expect(text(result)).toContain('is not a PNG, JPEG, WebP or GIF image');
  expect(submissions).toHaveLength(0);
});

it.each([
  { IMAGE_MAKER_API_KEY: 'sk-or-plugin', OPENROUTER_API_KEY: 'sk-or-shell', used: 'sk-or-plugin' },
  { IMAGE_MAKER_API_KEY: '', OPENROUTER_API_KEY: 'sk-or-shell', used: 'sk-or-shell' },
])('uses the plugin key first, then the environment ($used)', async ({ used, ...keys }) => {
  await client.close();
  await connect(keys);
  await generate();
  expect(submissions[0]?.key).toBe(`Bearer ${used}`);
});
