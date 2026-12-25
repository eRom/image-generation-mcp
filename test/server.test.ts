import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { TasksClientExtension } from '@modelcontextprotocol/client/ext/tasks';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { decodeTaskId, encodeTaskId } from '../src/batch';
import worker, { type Env } from '../src/index';

const API = 'https://openrouter.ai/api/v1';
const EXPIRES_AT = 1_800_000_000;

/** Stands in for OpenRouter. `polls` is how many checks a job takes to finish. */
class FakeOpenRouter {
  calls: { method: string; path: string; key: string | null; body?: any }[] = [];
  polls = 0;
  failJobs = new Set<number>();
  jobsStatus = 202;
  submitted = 0;
  private remaining = new Map<string, number>();

  fetch = async (url: string, init: RequestInit = {}): Promise<Response> => {
    if (url.startsWith('https://storage.example/')) return new Response(new Uint8Array(3000));
    if (!url.startsWith(API)) throw new Error(`Unexpected request to ${url}`);
    const path = url.slice(API.length);
    const body = init.body ? JSON.parse(init.body as string) : undefined;
    this.calls.push({ method: init.method ?? 'GET', path, key: new Headers(init.headers).get('authorization'), body });

    if (path === '/images/jobs') {
      if (this.jobsStatus !== 202) return Response.json({ error: { message: 'refused' } }, { status: this.jobsStatus });
      const id = `gen-img-1789480874-Ab3dEf9hIjKlMnOpQrS${this.submitted++}`;
      this.remaining.set(id, this.polls);
      return Response.json({ id, status: 'pending' }, { status: 202 });
    }
    if (path === '/images') return Response.json({ data: [{ b64_json: 'AAAA' }], usage: { cost: 0.02 } });

    const id = path.split('/').at(-1) as string;
    const left = this.remaining.get(id);
    if (left === undefined) return Response.json({ error: { message: 'not found' } }, { status: 404 });
    if (left > 0) {
      this.remaining.set(id, left - 1);
      return Response.json({ id, status: 'in_progress' });
    }
    if (this.failJobs.has(Number(id.at(-1)))) return Response.json({ id, status: 'failed', error: 'Blocked by moderation' });
    return Response.json({ id, status: 'completed', urls: [`https://storage.example/${id}`], expires_at: EXPIRES_AT, usage: { cost: 0.0336 } });
  };
}

const env = {
  IMAGES: {
    input: () => ({ transform: () => ({ output: async () => ({ response: () => new Response(new Uint8Array(300)) }) }) }),
  },
} as unknown as Env;

let openRouter: FakeOpenRouter;

async function connect(options: { tasks?: boolean; legacy?: boolean } = {}) {
  const extension = new TasksClientExtension();
  const client = new Client(
    { name: 'test', version: '1' },
    {
      versionNegotiation: { mode: options.legacy ? 'legacy' : { pin: '2026-07-28' } },
      extensions: options.tasks ? [extension] : [],
    },
  );
  await client.connect(
    new StreamableHTTPClientTransport(new URL('https://mcp.example/mcp'), {
      requestInit: { headers: { Authorization: 'Bearer sk-or-test' } },
      fetch: (url, init) => worker.fetch(new Request(url, init) as Parameters<typeof worker.fetch>[0], env) as Promise<Response>,
    }),
  );
  return { client, tasks: extension };
}

const generate = (args: Record<string, unknown> = {}) => ({ name: 'generate_image', arguments: { prompt: 'a red panda', ...args } });
const text = (result: any): string => result.content.find((block: any) => block.type === 'text').text;
const imageCount = (result: any): number => result.content.filter((block: any) => block.type === 'image').length;

beforeEach(() => {
  openRouter = new FakeOpenRouter();
  vi.stubGlobal('fetch', openRouter.fetch);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('without MCP Tasks', () => {
  it.each([{ legacy: true }, { legacy: false }])('waits and returns links with previews (%o)', async options => {
    const { client } = await connect(options);
    const result = await client.callTool(generate());
    expect(result.isError).toBeFalsy();
    expect(text(result)).toContain('https://storage.example/gen-img');
    expect(text(result)).toContain(new Date(EXPIRES_AT * 1000).toISOString());
    expect(text(result)).toContain('Cost: $0.0336');
    expect(imageCount(result)).toBe(1);
    expect(openRouter.calls[0]).toMatchObject({ path: '/images/jobs', key: 'Bearer sk-or-test', body: { model: 'google/gemini-nano-banana-3' } });
  });

  it('returns links only when asked', async () => {
    const { client } = await connect();
    expect(imageCount(await client.callTool(generate({ output: 'url' })))).toBe(0);
  });

  it('refuses n > 1 before spending anything', async () => {
    const { client } = await connect();
    const result = await client.callTool(generate({ n: 2 }));
    expect(result.isError).toBe(true);
    expect(openRouter.calls).toHaveLength(0);
  });

  it('hands over a task id instead of timing out, and get_image_result collects it', async () => {
    const { client } = await connect();
    openRouter.polls = 40;
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    const pending = client.callTool(generate(), { timeout: 1_000_000 });
    await vi.advanceTimersByTimeAsync(201_000);
    const message = text(await pending);
    vi.useRealTimers();
    expect(message).toContain('Still generating');
    // Outgoing requests must fit in a free Worker's allowance.
    expect(openRouter.calls.length).toBeLessThan(45);

    const { client: later } = await connect();
    while ((await openRouter.fetch(`${API}/images/jobs/gen-img-1789480874-Ab3dEf9hIjKlMnOpQrS0`).then(r => r.json()) as any).status !== 'completed');
    const result = await later.callTool({ name: 'get_image_result', arguments: { task_id: message.match(/task_id "(.+?)"/)?.[1] } });
    expect(text(result)).toContain('https://storage.example/');
    expect(openRouter.submitted).toBe(1);
  });
});

describe('with MCP Tasks', () => {
  it('answers with a task at once and completes it', async () => {
    openRouter.polls = 1;
    const { tasks } = await connect({ tasks: true });
    const outcome = await tasks.callTool(generate({ n: 4 }));
    if (outcome.kind !== 'task') throw new Error('expected a task');
    expect(outcome.task).toMatchObject({ status: 'working', ttlMs: 86_400_000 });
    expect(openRouter.submitted).toBe(4);

    // A different connection can pick the task up: nothing lives in the server.
    const { tasks: other } = await connect({ tasks: true });
    expect((await other.get(outcome.task.taskId)).status).toBe('working');
    const done = await other.waitFor(outcome.task.taskId, { pollIntervalMs: 1 });
    if (done.status !== 'completed') throw new Error('expected completion');
    expect(text(done.result).match(/https:\/\/storage/g)).toHaveLength(4);
    expect(text(done.result)).toContain('Cost: $0.1344');
    expect(imageCount(done.result)).toBe(4);
  });

  it('delivers the images that worked and says how many did not', async () => {
    openRouter.failJobs.add(1);
    const { tasks } = await connect({ tasks: true });
    const outcome = await tasks.callTool(generate({ n: 2 }));
    if (outcome.kind !== 'task') throw new Error('expected a task');
    const done = await tasks.get(outcome.task.taskId);
    if (done.status !== 'completed') throw new Error('expected completion');
    expect(text(done.result)).toContain('Only 1 of 2 images could be generated. Blocked by moderation');
  });

  it('reports a task whose jobs all failed as a tool error', async () => {
    openRouter.failJobs.add(0);
    const { tasks } = await connect({ tasks: true });
    const outcome = await tasks.callTool(generate());
    if (outcome.kind !== 'task') throw new Error('expected a task');
    expect(await tasks.get(outcome.task.taskId)).toMatchObject({ status: 'completed', result: { isError: true } });
  });

  it('acknowledges cancel and rejects unknown ids', async () => {
    const { tasks } = await connect({ tasks: true });
    const outcome = await tasks.callTool(generate());
    if (outcome.kind !== 'task') throw new Error('expected a task');
    await expect(tasks.cancel(outcome.task.taskId)).resolves.not.toThrow();
    await expect(tasks.get('nope')).rejects.toMatchObject({ code: -32602 });
    const expired = encodeTaskId({ createdAt: 0, output: 'url', requested: 1, jobIds: ['gone'] });
    await expect(tasks.get(expired)).rejects.toMatchObject({ code: -32602 });
  });

  it('keeps ids within the limit of Claude Code', () => {
    const id = 'gen-img-1789480874-Ab3dEf9hIjKlMnOpQrSt';
    const encode = (n: number) => encodeTaskId({ createdAt: 1_798_230_573_697, output: 'image', requested: n, jobIds: Array(n).fill(id) });
    expect(encode(1).length).toBeLessThanOrEqual(128);
    expect(encode(4).length).toBeLessThanOrEqual(1024);
  });

  it('never lets a forged id reach another OpenRouter path', () => {
    const forged = Buffer.from(JSON.stringify([0, 'url', 1, ['../../credits']])).toString('base64url');
    expect(decodeTaskId(forged)).toBeUndefined();
  });
});

describe('failures', () => {
  it('uses the blocking endpoint when the account cannot run jobs', async () => {
    openRouter.jobsStatus = 400;
    const { client } = await connect();
    const result = await client.callTool(generate({ output: 'url' }));
    expect(text(result)).toContain('no download link');
    expect(imageCount(result)).toBe(1);
  });

  it('explains missing credits without trying again', async () => {
    openRouter.jobsStatus = 402;
    const { client } = await connect();
    const result = await client.callTool(generate());
    expect(result.isError).toBe(true);
    expect(text(result)).toContain('balance may still be positive');
    expect(openRouter.calls).toHaveLength(1);
  });

  it('answers 401 without a key', async () => {
    const response = await worker.fetch(new Request('https://mcp.example/mcp', { method: 'POST' }) as Parameters<typeof worker.fetch>[0], env);
    expect(response.status).toBe(401);
  });
});
