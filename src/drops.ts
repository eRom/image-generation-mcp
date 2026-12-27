import { InvalidRequestError } from './models';

/** The link stops taking photos after this. */
export const DROP_OPEN_MS = 15 * 60_000;
/** A photo can be read for this long. With the hourly cleanup, nothing outlives two hours. */
export const PHOTO_TTL_MS = 60 * 60_000;
export const MAX_PHOTOS = 10;
/** The largest input of Cloudflare Images. */
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
/** Models read references at a few megabytes: tried in order until the file is light enough. */
const EDGES = [4096, 2560, 1600];
const MAX_REFERENCE_BYTES = 10 * 1024 * 1024;

const TOKEN = /^[\w-]{43}$/;
const DROP_ID = /^[\w-]{43}$/;
const PHOTO_NAME = /^[\w-]{1,40}\.(jpg|png)$/;

export interface Photo {
  name: string;
  url: string;
}

/** An error the page shows as it is. */
class DropError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Photos the user hands over on a web page, because a chat attachment never reaches this server.
 *
 * The page link holds a random token. The photos are read under its hash, so whoever receives
 * a photo URL, such as OpenRouter, cannot add or remove anything.
 */
export class Drops {
  constructor(
    private readonly bucket: R2Bucket,
    private readonly images: ImagesBinding,
    private readonly origin: string,
  ) {}

  async create(): Promise<{ pageUrl: string; referenceUrl: string }> {
    const token = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
    const id = await hash(token);
    await this.bucket.put(`drops/${id}`, '');
    // In the fragment, the token stays out of server logs.
    return { pageUrl: `${this.origin}/drop#${token}`, referenceUrl: `${this.origin}/photos/${id}` };
  }

  /** Replaces the URL of a drop by those of its photos. Any other URL is left alone. */
  async expand(urls: string[]): Promise<string[]> {
    const prefix = `${this.origin}/photos/`;
    const expanded = await Promise.all(
      urls.map(async url => {
        const id = url.startsWith(prefix) ? url.slice(prefix.length) : '';
        if (!DROP_ID.test(id)) return [url];
        const photos = await this.list(id);
        if (photos.length > 0) return photos.map(photo => photo.url);
        if (await this.bucket.head(`drops/${id}`)) {
          throw new InvalidRequestError('No photo was added on the page yet. Ask the user to add it there and to say when it is done. Nothing was billed.');
        }
        throw new InvalidRequestError('These photos have expired and were deleted. Call request_photos again for a new link. Nothing was billed.');
      }),
    );
    return expanded.flat();
  }

  /** Answers the page and the readers of the photos. `undefined` for any other path. */
  async handle(request: Request): Promise<Response | undefined> {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/photos/')) return this.read(request, pathname);
    if (pathname !== '/api/drop' && !pathname.startsWith('/api/drop/')) return undefined;
    try {
      return Response.json(await this.answer(request, pathname), { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
      if (error instanceof DropError) return Response.json({ error: error.message }, { status: error.status });
      console.error('Drop failed', error instanceof Error ? error.name : 'unknown error');
      return Response.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
    }
  }

  /** Deletes everything whose hour is over. */
  async clean(now = Date.now()): Promise<void> {
    let cursor: string | undefined;
    do {
      const page = await this.bucket.list({ cursor });
      const old = page.objects.filter(object => now - object.uploaded.getTime() >= PHOTO_TTL_MS).map(object => object.key);
      if (old.length > 0) await this.bucket.delete(old);
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
  }

  private async answer(request: Request, pathname: string): Promise<unknown> {
    const { id, expiresAt } = await this.open(request.headers.get('x-drop-token') ?? '');
    if (pathname === '/api/drop' && request.method === 'GET') return { expiresAt, maxPhotos: MAX_PHOTOS, photos: await this.list(id) };
    if (pathname === '/api/drop' && request.method === 'POST') return this.add(id, request);
    const name = pathname.slice('/api/drop/'.length);
    if (request.method === 'DELETE' && PHOTO_NAME.test(name)) {
      await this.bucket.delete(`photos/${id}/${name}`);
      return { deleted: true };
    }
    throw new DropError(404, 'Not found.');
  }

  private async open(token: string): Promise<{ id: string; expiresAt: number }> {
    const id = TOKEN.test(token) ? await hash(token) : undefined;
    const drop = id && (await this.bucket.head(`drops/${id}`));
    const expiresAt = drop ? drop.uploaded.getTime() + DROP_OPEN_MS : 0;
    if (!id || expiresAt <= Date.now()) throw new DropError(410, 'This link has expired.');
    return { id, expiresAt };
  }

  private async add(id: string, request: Request): Promise<Photo> {
    const tooLarge = new DropError(413, 'Over 20 MB.');
    if (Number(request.headers.get('content-length')) > MAX_UPLOAD_BYTES) throw tooLarge;
    if ((await this.list(id)).length >= MAX_PHOTOS) throw new DropError(409, `${MAX_PHOTOS} photos at most.`);
    const source = await request.blob();
    if (source.size > MAX_UPLOAD_BYTES) throw tooLarge;

    const { bytes, type } = await this.convert(source);
    // Names sort in the order the photos were added.
    const name = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${type === 'image/png' ? 'png' : 'jpg'}`;
    await this.bucket.put(`photos/${id}/${name}`, bytes, { httpMetadata: { contentType: type } });
    return this.photo(id, name);
  }

  /** Always re-encoded: that turns HEIC into JPEG, applies the rotation and drops the GPS position. */
  private async convert(source: Blob): Promise<{ bytes: ArrayBuffer; type: 'image/png' | 'image/jpeg' }> {
    const unreadable = new DropError(415, 'Not a readable image.');
    try {
      const { format } = await this.images.info(source.stream());
      if (format === 'image/svg+xml') throw unreadable;
      // These can be transparent, which JPEG would lose.
      const type = ['image/png', 'image/webp', 'image/gif'].includes(format) ? 'image/png' : 'image/jpeg';
      for (const edge of EDGES) {
        const result = await this.images
          .input(source.stream())
          .transform({ width: edge, height: edge, fit: 'scale-down' })
          .output({ format: type, anim: false, ...(type === 'image/jpeg' ? { quality: 92 } : {}) });
        const bytes = await result.response().arrayBuffer();
        if (bytes.byteLength <= MAX_REFERENCE_BYTES) return { bytes, type };
      }
      throw new DropError(413, 'Too heavy.');
    } catch (error) {
      if (error instanceof DropError) throw error;
      console.error('Conversion failed', error instanceof Error ? error.message : 'unknown error');
      throw unreadable;
    }
  }

  private async list(id: string): Promise<Photo[]> {
    const { objects } = await this.bucket.list({ prefix: `photos/${id}/` });
    return objects.filter(isFresh).map(({ key }) => this.photo(id, key.slice(key.lastIndexOf('/') + 1)));
  }

  private async read(request: Request, pathname: string): Promise<Response> {
    const [, , id = '', name = '', ...rest] = pathname.split('/');
    const isPhoto = DROP_ID.test(id) && PHOTO_NAME.test(name) && rest.length === 0;
    if (!isPhoto || (request.method !== 'GET' && request.method !== 'HEAD')) return new Response('Not found.\n', { status: 404 });
    const photo = await this.bucket.get(`photos/${id}/${name}`);
    if (!photo || !isFresh(photo)) return new Response('This photo has expired.\n', { status: 404 });
    return new Response(request.method === 'HEAD' ? null : photo.body, {
      headers: {
        'Content-Type': photo.httpMetadata?.contentType ?? 'image/jpeg',
        'Content-Length': String(photo.size),
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex',
      },
    });
  }

  private photo(id: string, name: string): Photo {
    return { name, url: `${this.origin}/photos/${id}/${name}` };
  }
}

function isFresh({ uploaded }: { uploaded: Date }): boolean {
  return Date.now() - uploaded.getTime() < PHOTO_TTL_MS;
}

async function hash(token: string): Promise<string> {
  return Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))).toString('base64url');
}
