import { afterAll, describe, expect, test } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHttpRpc } from './create-http-rpc.ts';

describe('createHttpRpc', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'rpc-'));
  const tokenFile = join(dir, 'token');
  await Bun.write(tokenFile, 'secret-token\n');
  const seen: { path: string; auth: string | null; type: string | null; body: string }[] = [];
  const server = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    async fetch(request) {
      const url = new URL(request.url);
      const body = await request.text();
      seen.push({
        path: url.pathname,
        auth: request.headers.get('authorization'),
        type: request.headers.get('content-type'),
        body,
      });
      if (url.pathname.endsWith('/broken')) return new Response('{"code":"nope"}', { status: 400 });
      if (url.pathname.endsWith('/empty')) return new Response('');
      return Response.json({ ok: true });
    },
  });
  afterAll(async () => {
    server.stop();
    await rm(dir, { recursive: true });
  });
  const rpc = createHttpRpc(`http://127.0.0.1:${server.port}`, tokenFile);

  test('posts JSON to the method with the token from the file', async () => {
    expect(await rpc.call<unknown>('get-profile', { a: 1 })).toEqual({ ok: true });
    expect(seen.at(-1)).toMatchObject({
      path: '/api/main/methods/get-profile',
      auth: 'Token secret-token',
      type: 'application/json',
      body: '{"a":1}',
    });
  });

  test('uploads a file as multipart with its fields', async () => {
    await rpc.upload(
      'upload-chunk',
      { sessionId: 's', index: '0' },
      { name: 'f.woff2', type: 'font/woff2', bytes: new Uint8Array([1, 2]) },
    );
    expect(seen.at(-1)?.type).toContain('multipart/form-data');
    expect(seen.at(-1)?.body).toContain('name="sessionId"');
  });

  test('an error answer throws with what Penpot said; an empty answer is undefined', async () => {
    expect(rpc.call('broken', {})).rejects.toThrow('nope');
    expect(await rpc.call('empty', {})).toBeUndefined();
  });

  test('refuses a Penpot that is not on this machine', () => {
    expect(() => createHttpRpc('https://example.com', tokenFile)).toThrow('127.0.0.1');
  });
});
