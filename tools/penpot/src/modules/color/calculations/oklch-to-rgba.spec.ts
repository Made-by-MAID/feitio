import { describe, expect, test } from 'bun:test';
import { oklchToRgba } from './oklch-to-rgba.ts';

function channels(hex: string): number[] {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
}

describe('oklchToRgba', () => {
  test('white and black', () => {
    expect(oklchToRgba({ l: 1, c: 0, h: 0, alpha: 1 })).toEqual({ hex: '#ffffff', opacity: 1 });
    expect(oklchToRgba({ l: 0, c: 0, h: 0, alpha: 1 })).toEqual({ hex: '#000000', opacity: 1 });
  });

  test('matches what Chrome paints on a canvas, within one step per channel', () => {
    // Read from Chrome 2D canvas: accent, page surface, and a green outside the sRGB gamut.
    const painted: [[number, number, number], number[]][] = [
      [
        [0.54, 0.165, 40],
        [185, 66, 9],
      ],
      [
        [0.96, 0.018, 80],
        [248, 241, 229],
      ],
      [
        [0.7, 0.4, 145],
        [0, 210, 0],
      ],
    ];
    for (const [[l, c, h], chrome] of painted) {
      const ours = channels(oklchToRgba({ l, c, h, alpha: 1 }).hex);
      ours.forEach((v, i) => {
        expect(Math.abs(v - (chrome[i] ?? 0))).toBeLessThanOrEqual(1);
      });
    }
  });

  test('keeps the alpha apart', () => {
    expect(oklchToRgba({ l: 0.26, c: 0.022, h: 55, alpha: 0.15 }).opacity).toBe(0.15);
  });
});
