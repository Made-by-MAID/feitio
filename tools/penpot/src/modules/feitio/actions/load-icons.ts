import { join } from 'node:path';
import { parseIcon } from '../calculations/parse-icon.ts';
import type { Icon } from '../data/icon.ts';

/** Reads the named icons from Feitio's icons folder. */
export async function loadIcons(iconsDir: string, names: readonly string[]): Promise<Icon[]> {
  return Promise.all(
    names.map(async (name) =>
      parseIcon(name, await Bun.file(join(iconsDir, `${name}.svg`)).text()),
    ),
  );
}
