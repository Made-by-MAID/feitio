import { describe, expect, test } from 'bun:test';
import { parseIcon } from './parse-icon.ts';

const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M1 2L3 4"/><path fill="currentColor" stroke="none" d="M5 5h1v1z"/></svg>';

describe('parseIcon', () => {
  test('the lines, the filled shapes and the line width', () => {
    expect(parseIcon('warn', svg)).toEqual({
      name: 'warn',
      strokeWidth: 2.3,
      paths: [
        { d: 'M1 2L3 4', filled: false },
        { d: 'M5 5h1v1z', filled: true },
      ],
    });
  });

  test('an icon not drawn on the 24 grid is refused', () => {
    expect(() => parseIcon('odd', svg.replace('0 0 24 24', '0 0 16 16'))).toThrow('odd');
  });
});
