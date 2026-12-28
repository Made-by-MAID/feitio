import type { FontFace } from '../data/font-face.ts';

const families: Record<string, string> = { alegreya: 'Alegreya', 'alegreya-sans': 'Alegreya Sans' };

/**
 * The faces of the fonts bundled with the tool (`fonts/<family>-<weight>-<style>.woff2`): Feitio's
 * Alegreya and Alegreya Sans complete, Latin Extended included, with the same metrics and kerning as the
 * subsets Feitio serves.
 */
export function bundledFontFaces(fileNames: readonly string[]): FontFace[] {
  return fileNames
    .map((file) => ({ file, match: file.match(/^([a-z-]+)-(\d{3})-(normal|italic)\.woff2$/) }))
    .flatMap(({ file, match }) => {
      const family = families[match?.[1] ?? ''];
      if (!match || !family) return [];
      return [{ family, weight: Number(match[2]), style: match[3] as FontFace['style'], file }];
    })
    .sort(
      (a, b) =>
        a.family.localeCompare(b.family) || a.weight - b.weight || a.style.localeCompare(b.style),
    );
}
