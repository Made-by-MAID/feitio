import { join } from 'node:path';
import * as fontkit from 'fontkit';
import { closestFace } from '../calculations/closest-face.ts';
import type { FaceKey, FontFace, TextMeasurer } from '../data/font-face.ts';

/** Measures text with the very font files Feitio ships, through fontkit (kerning on, as in the browser). */
export function createFontkitMeasurer(fontsDir: string, faces: readonly FontFace[]): TextMeasurer {
  const fonts = new Map<string, fontkit.Font>();

  function font(key: FaceKey): fontkit.Font {
    const face = closestFace(faces, key);
    if (!face) throw new Error(`no font file for ${key.family} ${key.weight} ${key.style}`);
    const known = fonts.get(face.file);
    if (known) return known;
    const loaded = fontkit.openSync(join(fontsDir, face.file)) as fontkit.Font;
    fonts.set(face.file, loaded);
    return loaded;
  }

  return {
    metrics(key) {
      const f = font(key);
      return { ascent: f.ascent / f.unitsPerEm, descent: -f.descent / f.unitsPerEm };
    },
    width(text, key, size, letterSpacing) {
      const f = font(key);
      const run = f.layout(text);
      const advance = run.positions.reduce((sum, p) => sum + p.xAdvance, 0);
      return (advance / f.unitsPerEm) * size + letterSpacing * [...text].length;
    },
  };
}
