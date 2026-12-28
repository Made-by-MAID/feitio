import type { PenpotToken } from '../data/token.ts';

/**
 * The control sizes Feitio keeps in base.css rather than in its token files (padding and least height of
 * buttons and fields), from the first `:root` of `@layer feitio.base`: the comfortable density.
 */
export function controlTokens(baseCss: string): PenpotToken[] {
  const layer = baseCss.indexOf('@layer feitio.base');
  if (layer < 0) return [];
  const open = baseCss.indexOf(':root', layer);
  const block = baseCss.slice(open, baseCss.indexOf('}', open));
  return [...block.matchAll(/--feitio-control-([a-z-]+):\s*([^;]+);/g)].map(
    ([, key = '', value = '']) => ({
      name: `control.${key}`,
      type: key.startsWith('min-size') ? 'sizing' : 'spacing',
      value: value.trim(),
      description: `From --feitio-control-${key} in base.css (comfortable density).`,
    }),
  );
}
