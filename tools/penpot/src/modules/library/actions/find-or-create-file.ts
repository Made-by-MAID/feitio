import type { PenpotRpc } from '../../rpc/data/penpot-rpc.ts';

type FileRow = { id: string; name: string; isShared?: boolean };

/**
 * The id of the project's file with this name, created as a shared library when there is none, and marked
 * shared when it is not. Never touches another file.
 */
export async function findOrCreateFile(
  rpc: PenpotRpc,
  projectId: string,
  name: string,
): Promise<string> {
  const files = await rpc.call<FileRow[]>('get-project-files', { projectId });
  const found = files.filter((f) => f.name === name);
  if (found.length > 1)
    throw new Error(`the project has ${found.length} files named ${name}: keep one and run again`);
  const [file] = found;
  if (!file)
    return (await rpc.call<FileRow>('create-file', { name, projectId, isShared: true })).id;
  if (!file.isShared) await rpc.call('set-file-shared', { id: file.id, isShared: true });
  return file.id;
}
