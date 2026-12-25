import type { CallToolResult } from '@modelcontextprotocol/server';
import type { CreateTaskParams, DetailedTask, Task, TaskStore } from '@modelcontextprotocol/server/ext/tasks';

import { type Batch, check, decodeTaskId, encodeTaskId, type Outcome } from './batch';
import type { OpenRouterClient } from './openrouter';

/** OpenRouter forgets a job 24 hours after it completes. */
export const TASK_TTL_MS = 24 * 60 * 60 * 1000;
export const POLL_INTERVAL_MS = 2000;

/** MCP tasks backed by OpenRouter jobs. `create` expects the jobs to be running already. */
export class OpenRouterTaskStore implements TaskStore {
  constructor(
    private readonly client: OpenRouterClient,
    private readonly render: (outcome: Outcome) => Promise<CallToolResult>,
  ) {}

  async create({ context }: CreateTaskParams): Promise<Task> {
    const batch = context?.batch as Batch;
    return { ...describe(encodeTaskId(batch), batch), status: 'working' };
  }

  async get(taskId: string): Promise<DetailedTask | undefined> {
    const batch = decodeTaskId(taskId);
    const state = batch && (await check(this.client, batch));
    if (!state) return undefined;
    const task = describe(taskId, batch);
    if (!state.done) {
      return { ...task, status: 'working', statusMessage: state.total > 1 ? `${state.finished} of ${state.total} images done` : 'Generating' };
    }
    return { ...task, status: 'completed', result: { ...(await this.render(state.outcome)) } };
  }

  /** These tasks never ask for input. */
  async update(taskId: string): Promise<boolean> {
    return decodeTaskId(taskId) !== undefined;
  }

  /** Acknowledged only: OpenRouter cannot cancel a job, so it still finishes and is billed. */
  async cancel(taskId: string): Promise<boolean> {
    return decodeTaskId(taskId) !== undefined;
  }
}

function describe(taskId: string, batch: Batch) {
  return {
    taskId,
    createdAt: new Date(batch.createdAt).toISOString(),
    lastUpdatedAt: new Date().toISOString(),
    ttlMs: TASK_TTL_MS,
    pollIntervalMs: POLL_INTERVAL_MS,
  };
}
