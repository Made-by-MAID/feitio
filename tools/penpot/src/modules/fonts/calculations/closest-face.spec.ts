import { describe, expect, test } from 'bun:test';
import { closestFace } from './closest-face.ts';

const faces = [
  { family: 'Sans', weight: 500, style: 'normal' as const, file: 'a' },
  { family: 'Sans', weight: 700, style: 'normal' as const, file: 'b' },
  { family: 'Serif', weight: 400, style: 'italic' as const, file: 'c' },
];

describe('closestFace', () => {
  test('the exact face when there is one', () => {
    expect(closestFace(faces, { family: 'Sans', weight: 700, style: 'normal' })?.file).toBe('b');
  });

  test('else the nearest weight of the family, as the browser picks it', () => {
    expect(closestFace(faces, { family: 'Sans', weight: 400, style: 'normal' })?.file).toBe('a');
    expect(closestFace(faces, { family: 'Sans', weight: 800, style: 'normal' })?.file).toBe('b');
    expect(closestFace(faces, { family: 'Serif', weight: 400, style: 'normal' })?.file).toBe('c');
  });

  test('nothing for a family Feitio does not ship', () => {
    expect(closestFace(faces, { family: 'Mono', weight: 400, style: 'normal' })).toBeUndefined();
  });
});
