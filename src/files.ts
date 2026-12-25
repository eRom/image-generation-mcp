import { randomUUID } from 'node:crypto';
import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { isAbsolute, join } from 'node:path';

import type { CallToolResult } from '@modelcontextprotocol/server';

import type { GeneratedImage, Outcome } from './batch';
import { InvalidRequestError } from './models';
import { costLine, load, missing, nothingGenerated } from './render';

const MAX_REFERENCE_BYTES = 20 * 1024 * 1024;

/** A path becomes a data URL. Only real images are read, so no other private file can leave the computer. */
export async function readReference(reference: string): Promise<string> {
  if (reference.startsWith('https://')) return reference;
  const path = reference.startsWith('~/') ? join(homedir(), reference.slice(2)) : reference;
  if (!isAbsolute(path)) throw new InvalidRequestError(`${reference} is neither an absolute path nor an HTTPS URL.`);
  const bytes = await readFile(path).catch(() => {
    throw new InvalidRequestError(`Cannot read ${reference}.`);
  });
  const type = imageType(bytes);
  if (!type) throw new InvalidRequestError(`${reference} is not a PNG, JPEG, WebP or GIF image.`);
  if (bytes.length > MAX_REFERENCE_BYTES) throw new InvalidRequestError(`${reference} is over 20 MB. Reduce it first.`);
  return `data:image/${type};base64,${bytes.toString('base64')}`;
}

/** Saves the originals. Reading a result twice gives the same files, so nothing is duplicated. */
export async function saveOutcome(outcome: Outcome, directory: string): Promise<CallToolResult> {
  if (outcome.images.length === 0) return nothingGenerated(outcome);
  const lines = missing(outcome);
  await mkdir(directory, { recursive: true });
  for (const image of outcome.images) {
    try {
      lines.push(`Saved: ${await save(image, directory)}`);
    } catch (error) {
      // The image is paid for: always leave a way to get it.
      const reason = error instanceof Error ? error.message : String(error);
      lines.push(`Could not save an image (${reason}).${image.url ? ` Download it within 24 hours: ${image.url}` : ''}`);
    }
  }
  return { content: [{ type: 'text', text: [...lines, ...costLine(outcome)].join('\n') }] };
}

async function save(image: GeneratedImage, directory: string): Promise<string> {
  const name = image.id ?? `image-${randomUUID()}`;
  for (const type of ['png', 'jpeg', 'webp']) {
    const existing = join(directory, `${name}.${type}`);
    if (await access(existing).then(() => true, () => false)) return existing;
  }
  const bytes = Buffer.from(await (await load(image)).arrayBuffer());
  const path = join(directory, `${name}.${imageType(bytes) ?? 'png'}`);
  // Renamed once complete, so an interrupted download never looks like a finished image.
  const partial = `${path}.${randomUUID()}.part`;
  await writeFile(partial, bytes);
  await rename(partial, path);
  return path;
}

function imageType(bytes: Buffer): 'png' | 'jpeg' | 'webp' | 'gif' | undefined {
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpeg';
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  if (bytes.toString('latin1', 0, 4) === 'GIF8') return 'gif';
  return undefined;
}
