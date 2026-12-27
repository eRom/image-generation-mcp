import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DROP_OPEN_MS, MAX_PHOTOS, PHOTO_TTL_MS } from '../src/drops';
import worker, { type Env } from '../src/index';

const ORIGIN = 'https://mcp.example';
const OWNER = 'user_owner';

/** The part of R2 the server uses, two entries per page to exercise paging. */
class FakeBucket {
  objects = new Map<string, { key: string; body: ArrayBuffer; uploaded: Date; size: number; httpMetadata?: R2HTTPMetadata }>();

  async put(key: string, value: string | ArrayBuffer, options: { httpMetadata?: R2HTTPMetadata } = {}) {
    const body = await new Response(value).arrayBuffer();
    this.objects.set(key, { key, body, size: body.byteLength, uploaded: new Date(), ...options });
  }
  async get(key: string) {
    return this.objects.get(key) ?? null;
  }
  head = this.get;
  async delete(keys: string | string[]) {
    for (const key of [keys].flat()) this.objects.delete(key);
  }
  async list({ prefix = '', cursor }: { prefix?: string; cursor?: string } = {}) {
    const all = [...this.objects.values()].filter(({ key }) => key.startsWith(prefix)).sort((a, b) => (a.key < b.key ? -1 : 1));
    if (prefix) return { objects: all, truncated: false };
    const rest = all.filter(({ key }) => !cursor || key > cursor);
    return { objects: rest.slice(0, 2), truncated: rest.length > 2, cursor: rest[1]?.key };
  }
}

let bucket: FakeBucket;
let env: Env;
let owner: string;
let submitted: any[];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  bucket = new FakeBucket();
  owner = OWNER;
  submitted = [];
  env = {
    DROP_OWNER: OWNER,
    DROPS: bucket,
    IMAGES: {
      info: async (stream: ReadableStream) => {
        const text = await new Response(stream).text();
        if (!text.startsWith('image/')) throw new Error('not an image');
        return { format: text };
      },
      input: () => ({ transform: () => ({ output: async ({ format }: { format: string }) => ({ response: () => new Response(`converted to ${format}`) }) }) }),
    },
  } as unknown as Env;
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    if (url.endsWith('/key')) return Response.json({ data: { creator_user_id: owner } });
    if (url.endsWith('/images/jobs')) {
      submitted.push(JSON.parse(init.body as string));
      return Response.json({ id: 'job', status: 'pending' }, { status: 202 });
    }
    return Response.json({ id: 'job', status: 'completed', urls: [], error: null });
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const send = (path: string, init?: RequestInit) =>
  worker.fetch(new Request(new URL(path, ORIGIN), init) as Parameters<typeof worker.fetch>[0], env) as Promise<Response>;

async function connect() {
  const client = new Client({ name: 'test', version: '1' });
  await client.connect(
    new StreamableHTTPClientTransport(new URL('/mcp', ORIGIN), {
      requestInit: { headers: { Authorization: 'Bearer sk-or-test' } },
      fetch: (url, init) => send(String(url), init),
    }),
  );
  return client;
}

const text = (result: any): string => result.content[0].text;

async function requestPhotos() {
  const message = text(await (await connect()).callTool({ name: 'request_photos', arguments: {} }));
  const token = message.match(/\/drop#([\w-]+)/)?.[1] as string;
  const reference = message.match(/\["(.+?)"\]/)?.[1] as string;
  const page = (method: string, path = '', body?: BodyInit) => send(`/api/drop${path}`, { method, body, headers: { 'X-Drop-Token': token } });
  return { token, reference, page };
}

const edit = async (references: string[]) =>
  (await connect()).callTool({ name: 'generate_image', arguments: { prompt: 'make it blue', reference_image_urls: references } });

describe('photos added on the page', () => {
  it('become the references of the edit, in order, next to ordinary URLs', async () => {
    const { reference, page } = await requestPhotos();
    const first: any = await (await page('POST', '', 'image/heic')).json();
    vi.setSystemTime(Date.now() + 1);
    const second: any = await (await page('POST', '', 'image/png')).json();
    expect(await (await page('GET')).json()).toMatchObject({ photos: [first, second], maxPhotos: MAX_PHOTOS });

    await edit([reference, 'https://example.com/a.png']);
    expect(submitted[0].input_references.map((item: any) => item.image_url.url)).toEqual([first.url, second.url, 'https://example.com/a.png']);

    const photo = await send(first.url);
    expect(photo.headers.get('content-type')).toBe('image/jpeg');
    expect(await photo.text()).toBe('converted to image/jpeg');
    // Transparency is kept.
    expect((await send(second.url)).headers.get('content-type')).toBe('image/png');
    expect(await (await send(first.url, { method: 'HEAD' })).text()).toBe('');
  });

  it('can be removed', async () => {
    const { reference, page } = await requestPhotos();
    const { name, url }: any = await (await page('POST', '', 'image/jpeg')).json();
    expect((await page('DELETE', `/${name}`)).status).toBe(200);
    expect((await send(url)).status).toBe(404);
    expect(text(await edit([reference]))).toContain('No photo was added');
    expect(submitted).toHaveLength(0);
  });

  it('are refused when unreadable, too heavy or too many', async () => {
    const { page } = await requestPhotos();
    expect((await page('POST', '', 'a text file')).status).toBe(415);
    expect((await page('POST', '', 'image/svg+xml')).status).toBe(415);
    expect((await page('POST', '', new Uint8Array(20 * 1024 * 1024 + 1))).status).toBe(413);
    for (let i = 0; i < MAX_PHOTOS; i++) {
      vi.setSystemTime(Date.now() + 1);
      expect((await page('POST', '', 'image/jpeg')).status).toBe(200);
    }
    expect((await page('POST', '', 'image/jpeg')).status).toBe(409);
  });
});

describe('access', () => {
  it('is only for the owner of the server', async () => {
    owner = 'user_other';
    const result = await (await connect()).callTool({ name: 'request_photos', arguments: {} });
    expect(result.isError).toBe(true);
    expect(bucket.objects.size).toBe(0);
  });

  it('hides the tool when no owner is set', async () => {
    env.DROP_OWNER = undefined;
    const { tools } = await (await connect()).listTools();
    expect(tools.map(tool => tool.name)).not.toContain('request_photos');
    expect(tools.find(tool => tool.name === 'generate_image')?.description).not.toContain('request_photos');
  });

  it('needs the token of the page, which a photo URL does not reveal', async () => {
    const { reference } = await requestPhotos();
    for (const token of ['', 'x'.repeat(43), reference.split('/').at(-1) as string]) {
      expect((await send('/api/drop', { method: 'POST', body: 'image/jpeg', headers: { 'X-Drop-Token': token } })).status).toBe(410);
    }
    expect((await send(new URL(reference).pathname)).status).toBe(404);
  });
});

describe('expiry', () => {
  it('closes the page, then the photos, then deletes everything', async () => {
    const { reference, page } = await requestPhotos();
    const { url }: any = await (await page('POST', '', 'image/jpeg')).json();

    vi.setSystemTime(Date.now() + DROP_OPEN_MS);
    expect((await page('POST', '', 'image/jpeg')).status).toBe(410);
    expect((await send(url)).status).toBe(200);
    await worker.scheduled({} as ScheduledController, env);
    expect(bucket.objects.size).toBe(2);

    await requestPhotos();
    vi.setSystemTime(Date.now() + PHOTO_TTL_MS - DROP_OPEN_MS);
    expect((await send(url)).status).toBe(404);
    await worker.scheduled({} as ScheduledController, env);
    expect([...bucket.objects.keys()].every(key => key.startsWith('drops/'))).toBe(true);
    expect(bucket.objects.size).toBe(1);
    expect(text(await edit([reference]))).toContain('expired');
  });
});
