import { describe, expect, test } from 'bun:test';
import { join } from 'node:path';
import { libraryFiles } from './library-files.ts';

describe('libraryFiles', () => {
  test("every component of Feitio's docs is in exactly one file", async () => {
    const content = join(
      import.meta.dir,
      '..',
      '..',
      '..',
      '..',
      '..',
      '..',
      'apps',
      'docs',
      'src',
      'content',
    );
    const drafts = [
      ...(await Bun.file(join(content, 'drafts.json')).json()),
      ...(
        await Promise.all(
          [...new Bun.Glob('*.json').scanSync(join(content, 'drafts'))].map((f) =>
            Bun.file(join(content, 'drafts', f)).json(),
          ),
        )
      ).flat(),
    ] as { name: string; group: string }[];
    const docs = drafts
      .filter((c) => c.group !== 'templates')
      .map((c) => c.name)
      .sort();
    const ours = libraryFiles.flatMap((f) => f.components);
    expect(new Set(ours).size).toBe(ours.length);
    expect([...ours].sort()).toEqual(docs);
  });

  test('Foundations comes first and every file has its own colour', () => {
    expect(libraryFiles[0]?.slug).toBe('foundations');
    expect(new Set(libraryFiles.map((f) => f.colour)).size).toBe(libraryFiles.length);
  });
});
