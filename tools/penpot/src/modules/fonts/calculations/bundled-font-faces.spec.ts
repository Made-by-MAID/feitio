import { describe, expect, test } from 'bun:test';
import { bundledFontFaces } from './bundled-font-faces.ts';

describe('bundledFontFaces', () => {
  test('family, weight and style from the file names, other files left out', () => {
    expect(
      bundledFontFaces([
        'alegreya-sans-700-normal.woff2',
        'alegreya-400-italic.woff2',
        'OFL.txt',
        'mono-400-normal.woff2',
      ]),
    ).toEqual([
      { family: 'Alegreya', weight: 400, style: 'italic', file: 'alegreya-400-italic.woff2' },
      {
        family: 'Alegreya Sans',
        weight: 700,
        style: 'normal',
        file: 'alegreya-sans-700-normal.woff2',
      },
    ]);
  });
});
