import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { FeitioTokenFiles } from '../calculations/build-token-library.ts';

const modes: Record<string, string> = { light: 'day', dark: 'night' };

/** Reads Feitio's token files (tokens/base, tokens/themes/<theme>.<light|dark>) and base.css from its core package. */
export async function loadFeitioTokenFiles(coreDir: string): Promise<FeitioTokenFiles> {
  const base = await Bun.file(join(coreDir, 'tokens', 'base.tokens.json')).json();
  const names = (await readdir(join(coreDir, 'tokens', 'themes')))
    .filter((n) => n.endsWith('.tokens.json'))
    .sort();
  const themes = await Promise.all(
    names.map(async (fileName) => {
      const [name = '', scheme = ''] = fileName.split('.');
      const file = await Bun.file(join(coreDir, 'tokens', 'themes', fileName)).json();
      return { name, mode: modes[scheme] ?? scheme, file };
    }),
  );
  const baseCss = await Bun.file(join(coreDir, 'css', 'base.css')).text();
  return {
    base,
    themes: themes.sort((a, b) => (a.mode === 'day' ? -1 : b.mode === 'day' ? 1 : 0)),
    baseCss,
  };
}
