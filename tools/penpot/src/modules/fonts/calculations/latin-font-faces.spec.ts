import { describe, expect, test } from 'bun:test';
import { latinFontFaces } from './latin-font-faces.ts';

const css = `
/* alegreya-latin-ext-400-normal */
@font-face {
  font-family: "Alegreya";
  font-style: normal;
  font-weight: 400;
  src: url("../fonts/alegreya-latin-ext-400-normal.woff2") format("woff2");
}
@font-face {
  font-family: "Alegreya";
  font-style: italic;
  font-weight: 400;
  src: url("../fonts/alegreya-latin-400-italic.woff2") format("woff2");
}
@font-face {
  font-family: "Alegreya Sans";
  font-style: normal;
  font-weight: 700;
  src: url("../fonts/alegreya-sans-latin-700-normal.woff2") format("woff2");
}`;

describe('latinFontFaces', () => {
  test('the faces of the Latin subset (Portuguese, English...), with their files', () => {
    expect(latinFontFaces(css)).toEqual([
      { family: 'Alegreya', weight: 400, style: 'italic', file: 'alegreya-latin-400-italic.woff2' },
      {
        family: 'Alegreya Sans',
        weight: 700,
        style: 'normal',
        file: 'alegreya-sans-latin-700-normal.woff2',
      },
    ]);
  });
});
