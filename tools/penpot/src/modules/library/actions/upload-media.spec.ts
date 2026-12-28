import { describe, expect, test } from 'bun:test';
import { inMemoryRpc } from '../../rpc/actions/in-memory-rpc.ts';
import { uploadMedia } from './upload-media.ts';

describe('uploadMedia', () => {
  test("posts the picture to the file's media and answers its id and size", async () => {
    const rpc = inMemoryRpc({
      'upload-file-media-object': () => ({
        id: 'm1',
        width: 20,
        height: 10,
        mtype: 'image/png',
        name: 'x',
      }),
    });
    expect(await uploadMedia(rpc, 'f', 'demo', new Uint8Array([1]))).toEqual({
      id: 'm1',
      width: 20,
      height: 10,
      mtype: 'image/png',
    });
    expect(rpc.calls[0]?.params).toEqual({
      'file-id': 'f',
      'is-local': 'true',
      name: 'demo',
      file: 'demo.png',
    });
  });
});
