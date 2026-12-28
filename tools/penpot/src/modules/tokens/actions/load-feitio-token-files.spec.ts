import { afterAll, describe, expect, test } from 'bun:test';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadFeitioTokenFiles } from './load-feitio-token-files.ts';

describe('loadFeitioTokenFiles', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'feitio-core-'));
  afterAll(() => rm(dir, { recursive: true }));
  await mkdir(join(dir, 'tokens', 'themes'), { recursive: true });
  await mkdir(join(dir, 'css'));
  await Bun.write(join(dir, 'tokens', 'base.tokens.json'), '{"a":1}');
  await Bun.write(join(dir, 'tokens', 'themes', 'casa.dark.tokens.json'), '{"d":1}');
  await Bun.write(join(dir, 'tokens', 'themes', 'casa.light.tokens.json'), '{"l":1}');
  await Bun.write(join(dir, 'tokens', 'themes', 'README.md'), 'not a theme');
  await Bun.write(join(dir, 'css', 'base.css'), ':root{}');

  test('reads the base, each theme with its mode (day first), and base.css', async () => {
    expect(await loadFeitioTokenFiles(dir)).toEqual({
      base: { a: 1 },
      themes: [
        { name: 'casa', mode: 'day', file: { l: 1 } },
        { name: 'casa', mode: 'night', file: { d: 1 } },
      ],
      baseCss: ':root{}',
    });
  });
});
