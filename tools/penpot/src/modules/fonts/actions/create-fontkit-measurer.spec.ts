import { describe, expect, test } from 'bun:test';
import { createFontkitMeasurer } from './create-fontkit-measurer.ts';

const fontsDir = `${import.meta.dir}/../../../../../../packages/core/fonts`;
const faces = [
  {
    family: 'Alegreya Sans',
    weight: 700,
    style: 'normal' as const,
    file: 'alegreya-sans-latin-700-normal.woff2',
  },
];

describe('createFontkitMeasurer', () => {
  const measurer = createFontkitMeasurer(fontsDir, faces);
  const bold = { family: 'Alegreya Sans', weight: 700, style: 'normal' as const };

  test('measures a run as Chrome lays it out (Chrome: Salvar at 16px is 39.70px)', () => {
    const width = measurer.width('Salvar', bold, 16, 0);
    expect(width).toBeCloseTo(39.7, 1);
  });

  test('scales with the size and adds the letter spacing after every letter', () => {
    expect(measurer.width('Salvar', bold, 32, 0)).toBeCloseTo(
      measurer.width('Salvar', bold, 16, 0) * 2,
      5,
    );
    expect(measurer.width('ab', bold, 16, 1)).toBeCloseTo(measurer.width('ab', bold, 16, 0) + 2, 5);
  });

  test('a family it has no file for is an error', () => {
    expect(() =>
      measurer.width('x', { family: 'Mono', weight: 400, style: 'normal' }, 16, 0),
    ).toThrow('Mono');
  });

  test("the face's ascent and descent over its em", () => {
    expect(measurer.metrics(bold)).toEqual({ ascent: 0.9, descent: 0.3 });
  });
});
