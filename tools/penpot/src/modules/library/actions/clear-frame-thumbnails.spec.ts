import { describe, expect, test } from 'bun:test';
import { inMemoryRpc } from '../../rpc/actions/in-memory-rpc.ts';
import { clearFrameThumbnails } from './clear-frame-thumbnails.ts';

describe('clearFrameThumbnails', () => {
  test("deletes the pictures of the given pages' boards only", async () => {
    const rpc = inMemoryRpc({
      'get-file-object-thumbnails': () => ({ 'f/p1/b1/frame': 'uri', 'f/p2/b2/frame': 'uri' }),
      'delete-file-object-thumbnail': () => undefined,
    });
    expect(await clearFrameThumbnails(rpc, 'f', ['p1'])).toBe(1);
    expect(rpc.calls[1]?.params).toEqual({ fileId: 'f', objectId: 'f/p1/b1/frame' });
  });

  test('a file without pictures', async () => {
    const rpc = inMemoryRpc({ 'get-file-object-thumbnails': () => null });
    expect(await clearFrameThumbnails(rpc, 'f', ['p1'])).toBe(0);
  });
});
