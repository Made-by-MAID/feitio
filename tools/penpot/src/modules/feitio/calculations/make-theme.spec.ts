import { describe, expect, test } from 'bun:test';
import type { Resolved } from '../../tokens/calculations/resolve-tokens.ts';
import { makeTheme } from './make-theme.ts';

const resolved = new Map<string, Resolved>([
  ['color.text', { kind: 'color', value: { hex: '#111111', opacity: 1 } }],
  ['space.2', { kind: 'number', value: 8 }],
  [
    'shadow.lift',
    {
      kind: 'shadow',
      value: { x: 5, y: 6, blur: 0, spread: 0, color: { hex: '#000000', opacity: 0.9 } },
    },
  ],
  [
    'typography.label',
    {
      kind: 'typography',
      value: { family: 'Sans', size: 16, weight: 700, lineHeight: 1.2, letterSpacing: 0 },
    },
  ],
]);

describe('makeTheme', () => {
  const theme = makeTheme(resolved, () => ({ ascent: 0.9, descent: 0.3 }));

  test('values come bound to the token they were read from', () => {
    expect(theme.color('text')).toEqual({
      value: { hex: '#111111', opacity: 1 },
      token: 'color.text',
    });
    expect(theme.num('space.2')).toEqual({ value: 8, token: 'space.2' });
    expect(theme.shadow('lift').token).toBe('shadow.lift');
  });

  test('a text style from a typography and a colour', () => {
    expect(theme.text('label', 'text')).toEqual({
      family: 'Sans',
      weight: 700,
      size: 16,
      lineHeight: 1.2,
      letterSpacing: 0,
      color: { value: { hex: '#111111', opacity: 1 }, token: 'color.text' },
      typography: 'typography.label',
    });
  });

  test('a missing token, or one of another kind, throws', () => {
    expect(() => theme.num('space.9')).toThrow('space.9');
    expect(() => theme.num('color.text')).toThrow('color.text');
  });
});
