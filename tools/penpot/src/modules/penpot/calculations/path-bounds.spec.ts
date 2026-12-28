import { describe, expect, test } from 'bun:test';
import { pathBounds } from './path-bounds.ts';

describe('pathBounds', () => {
  test('the box of lines, relative or absolute', () => {
    expect(pathBounds('M1 2L5 8l-2 1z')).toEqual({ x: 1, y: 2, w: 4, h: 7 });
  });

  test('a curve reaches past its end points: its extremes count, not its control points', () => {
    const box = pathBounds('M0 0C0 10 10 10 10 0');
    expect(box.x).toBe(0);
    expect(box.w).toBe(10);
    expect(box.h).toBeCloseTo(7.5, 5);
  });

  test('shorthand curves (s) are expanded first', () => {
    expect(pathBounds('M0 0c0 10 10 10 10 0s10 -10 10 0').w).toBe(20);
  });

  test('horizontal and vertical lines and quadratic curves', () => {
    expect(pathBounds('M1 1H5V4')).toEqual({ x: 1, y: 1, w: 4, h: 3 });
    expect(pathBounds('M0 0Q5 10 10 0').h).toBeCloseTo(5, 5);
  });
});
