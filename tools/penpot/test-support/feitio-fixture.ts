import { join } from 'node:path';
import { makeTheme, type Theme } from '../src/modules/feitio/calculations/make-theme.ts';
import { parseIcon } from '../src/modules/feitio/calculations/parse-icon.ts';
import type { Icon } from '../src/modules/feitio/data/icon.ts';
import { createFontkitMeasurer } from '../src/modules/fonts/actions/create-fontkit-measurer.ts';
import { bundledFontFaces } from '../src/modules/fonts/calculations/bundled-font-faces.ts';
import { loadFeitioTokenFiles } from '../src/modules/tokens/actions/load-feitio-token-files.ts';
import { buildTokenLibrary } from '../src/modules/tokens/calculations/build-token-library.ts';
import { resolveTokens } from '../src/modules/tokens/calculations/resolve-tokens.ts';

/** Feitio's core package in this repository. */
export const feitioCore = join(import.meta.dir, '..', '..', '..', 'packages', 'core');

/** Feitio's day theme and every icon, read from packages/core, for the component specs. */
export async function feitioFixture(): Promise<{ theme: Theme; icons: Map<string, Icon> }> {
  const library = buildTokenLibrary(await loadFeitioTokenFiles(feitioCore));
  const [base, day] = library.sets;
  const fontsDir = join(import.meta.dir, '..', 'fonts');
  const measurer = createFontkitMeasurer(
    fontsDir,
    bundledFontFaces([...new Bun.Glob('*.woff2').scanSync(fontsDir)]),
  );
  const theme = makeTheme(
    resolveTokens([...(base?.tokens ?? []), ...(day?.tokens ?? [])], 16),
    (family) => measurer.metrics({ family, weight: 500, style: 'normal' }),
  );
  const names = [...new Bun.Glob('*.svg').scanSync(join(feitioCore, 'icons'))]
    .filter((f) => f !== 'sprite.svg')
    .map((f) => f.replace(/\.svg$/, ''));
  const icons = new Map(
    await Promise.all(
      names.map(
        async (n) =>
          [n, parseIcon(n, await Bun.file(join(feitioCore, 'icons', `${n}.svg`)).text())] as const,
      ),
    ),
  );
  return { theme, icons };
}
