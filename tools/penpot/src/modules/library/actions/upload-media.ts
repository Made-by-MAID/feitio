import type { PenpotRpc } from '../../rpc/data/penpot-rpc.ts';

export type Media = {
  readonly id: string;
  readonly width: number;
  readonly height: number;
  readonly mtype: string;
};

/** Uploads a PNG into the file's media, where an image fill can use it. */
export async function uploadMedia(
  rpc: PenpotRpc,
  fileId: string,
  name: string,
  bytes: Uint8Array,
): Promise<Media> {
  const media = await rpc.upload<Media>(
    'upload-file-media-object',
    { 'file-id': fileId, 'is-local': 'true', name },
    { name: `${name}.png`, type: 'image/png', bytes },
  );
  return { id: media.id, width: media.width, height: media.height, mtype: media.mtype };
}
