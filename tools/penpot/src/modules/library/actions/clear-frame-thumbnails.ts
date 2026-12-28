import type { PenpotRpc } from '../../rpc/data/penpot-rpc.ts';

/**
 * Removes the pictures Penpot keeps of the boards of these pages (`<file>/<page>/<board>/frame`): a sync
 * keeps the boards' ids, so without this the dashboard would go on showing a board as it was drawn
 * before. Penpot draws them again when it next needs them.
 */
export async function clearFrameThumbnails(
  rpc: PenpotRpc,
  fileId: string,
  pageIds: readonly string[],
): Promise<number> {
  const thumbnails = await rpc.call<Record<string, unknown>>('get-file-object-thumbnails', {
    fileId,
  });
  const stale = Object.keys(thumbnails ?? {}).filter((key) =>
    pageIds.some((page) => key.startsWith(`${fileId}/${page}/`)),
  );
  for (const objectId of stale)
    await rpc.call('delete-file-object-thumbnail', { fileId, objectId });
  return stale.length;
}
