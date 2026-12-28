import { join } from 'node:path';
import { loadIcons } from '../../feitio/actions/load-icons.ts';
import { makeTheme } from '../../feitio/calculations/make-theme.ts';
import type { Icon } from '../../feitio/data/icon.ts';
import { loadFeitioTokenFiles } from '../../tokens/actions/load-feitio-token-files.ts';
import { buildTokenLibrary } from '../../tokens/calculations/build-token-library.ts';
import { type Resolved, resolveTokens } from '../../tokens/calculations/resolve-tokens.ts';
import type { Kit } from '../data/component-definition.ts';

/**
 * Reads what the designs need from Feitio's core package: the token library, each theme's resolved
 * values (the base set resolves with the first theme, day), and every icon of the sprite.
 */
export async function loadKit(feitioCore: string) {
  const library = buildTokenLibrary(await loadFeitioTokenFiles(feitioCore));
  const [base, ...themed] = library.sets;
  if (!base) throw new Error('Feitio has no base tokens');
  const resolvedBySet = new Map<string, ReadonlyMap<string, Resolved>>(
    themed.map((set) => [set.name, resolveTokens([...base.tokens, ...set.tokens], 16)]),
  );
  const day = resolvedBySet.get(themed[0]?.name ?? '');
  if (!day) throw new Error('Feitio has no theme');
  resolvedBySet.set(base.name, day);
  const names = [...new Bun.Glob('*.svg').scanSync(join(feitioCore, 'icons'))]
    .filter((f) => f !== 'sprite.svg')
    .map((f) => f.replace(/\.svg$/, ''))
    .sort();
  const icons = await loadIcons(join(feitioCore, 'icons'), names);
  const byName = new Map(icons.map((i) => [i.name, i]));
  function icon(name: string): Icon {
    const found = byName.get(name);
    if (!found) throw new Error(`Feitio has no icon named ${name}`);
    return found;
  }
  const kit: Kit = { theme: makeTheme(day), icon, icons };
  return { library, resolvedBySet, kit };
}
