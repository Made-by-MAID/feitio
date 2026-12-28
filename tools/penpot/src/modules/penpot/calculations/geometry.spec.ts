import { describe, expect, test } from 'bun:test';
import { geometry } from './geometry.ts';

describe('geometry', () => {
  test('a box without rotation, as Penpot stores it: position, selrect, corners and identity transforms', () => {
    const identity = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    expect(geometry({ x: 10, y: 20, w: 30, h: 40 })).toEqual({
      x: 10,
      y: 20,
      width: 30,
      height: 40,
      rotation: 0,
      selrect: { x: 10, y: 20, width: 30, height: 40, x1: 10, y1: 20, x2: 40, y2: 60 },
      points: [
        { x: 10, y: 20 },
        { x: 40, y: 20 },
        { x: 40, y: 60 },
        { x: 10, y: 60 },
      ],
      transform: identity,
      transformInverse: identity,
    });
  });
});
