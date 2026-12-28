import { describe, expect, test } from 'bun:test';
import { inMemoryRpc } from '../../rpc/actions/in-memory-rpc.ts';
import { findOrCreateFile } from './find-or-create-file.ts';

describe('findOrCreateFile', () => {
  test('finds the file by name and shares it if it is not shared', async () => {
    const rpc = inMemoryRpc({
      'get-project-files': () => [
        { id: 'a', name: 'Other' },
        { id: 'f', name: 'Feitio', isShared: false },
      ],
      'set-file-shared': () => ({}),
    });
    expect(await findOrCreateFile(rpc, 'p', 'Feitio')).toBe('f');
    expect(rpc.calls[1]).toEqual({
      method: 'set-file-shared',
      params: { id: 'f', isShared: true },
    });
  });

  test('creates it as a shared library when the project has none', async () => {
    const rpc = inMemoryRpc({
      'get-project-files': () => [],
      'create-file': () => ({ id: 'new' }),
    });
    expect(await findOrCreateFile(rpc, 'p', 'Feitio')).toBe('new');
    expect(rpc.calls[1]?.params).toEqual({ name: 'Feitio', projectId: 'p', isShared: true });
  });

  test('two files with the name: it stops rather than guess', async () => {
    const rpc = inMemoryRpc({
      'get-project-files': () => [
        { id: 'a', name: 'Feitio', isShared: true },
        { id: 'b', name: 'Feitio', isShared: true },
      ],
    });
    expect(findOrCreateFile(rpc, 'p', 'Feitio')).rejects.toThrow('2 files');
  });
});
