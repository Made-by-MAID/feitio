import { describe, expect, test } from 'bun:test';
import { trimPath } from './trim-path.ts';

describe('trimPath', () => {
  const straight = 'M0 0 C1 0 2 0 3 0 C4 0 5 0 6 0';

  test('the whole path when the share is 1', () => {
    expect(trimPath(straight, 1)).toBe('M0 0C1 0 2 0 3 0C4 0 5 0 6 0');
  });

  test('a share cuts inside the curve where the length runs out', () => {
    const half = trimPath(straight, 0.75);
    expect(half.startsWith('M0 0C1 0 2 0 3 0C')).toBe(true);
    expect(half.endsWith('4.5 0')).toBe(true);
  });

  test('nothing to draw: an empty path', () => {
    expect(trimPath('M0 0', 0.5)).toBe('');
  });
});
