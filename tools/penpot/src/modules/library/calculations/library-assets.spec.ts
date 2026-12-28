import { describe, expect, test } from 'bun:test';
import type { Resolved } from '../../tokens/calculations/resolve-tokens.ts';
import type { TokenSet } from '../../tokens/data/token.ts';
import { libraryAssets } from './library-assets.ts';

const base: TokenSet = {
  name: 'base',
  tokens: [
    {
      name: 'typography.body',
      type: 'typography',
      value: { fontFamily: ['x'], fontSize: '1', fontWeight: '1', lineHeight: '1' },
      description: '',
    },
    {
      name: 'typography.label',
      type: 'typography',
      value: { fontFamily: ['x'], fontSize: '1', fontWeight: '1' },
      description: '',
    },
    {
      name: 'typography.lost',
      type: 'typography',
      value: { fontFamily: ['x'], fontSize: '1', fontWeight: '1', lineHeight: '1' },
      description: '',
    },
  ],
};
const day: TokenSet = {
  name: 'casa/day',
  tokens: [{ name: 'color.text', type: 'color', value: '#000', description: '' }],
};
const resolved = new Map<string, ReadonlyMap<string, Resolved>>([
  [
    'base',
    new Map<string, Resolved>([
      [
        'typography.body',
        {
          kind: 'typography',
          value: { family: 'Alegreya', size: 20, weight: 400, lineHeight: 1.6, letterSpacing: 0 },
        },
      ],
      [
        'typography.label',
        {
          kind: 'typography',
          value: { family: 'Alegreya Sans', size: 16, weight: 700, letterSpacing: 0 },
        },
      ],
    ]),
  ],
  [
    'casa/day',
    new Map<string, Resolved>([
      ['color.text', { kind: 'color', value: { hex: '#2d211a', opacity: 1 } }],
    ]),
  ],
]);

describe('libraryAssets', () => {
  const assets = libraryAssets(
    [base, day],
    resolved,
    new Map([['Alegreya', 'custom-a']]),
    (n) => `id:${n}`,
    'Feitio',
    () => ({ ascent: 0.9, descent: 0.3 }),
  );

  test('a colour per colour token of each theme set, grouped by set', () => {
    expect(assets.colors).toEqual([
      {
        id: 'id:color:casa/day:color.text',
        name: 'text',
        path: 'Feitio / casa / day',
        color: '#2d211a',
        opacity: 1,
      },
    ]);
  });

  test('a typography per typography token, in the team font', () => {
    expect(assets.typographies.slice(0, 1)).toEqual([
      {
        id: 'id:typography:typography.body',
        name: 'body',
        path: 'Feitio',
        fontId: 'custom-a',
        fontFamily: 'Alegreya',
        fontVariantId: 'normal-400',
        fontSize: '20',
        fontWeight: '400',
        fontStyle: 'normal',
        lineHeight: '1.6',
        letterSpacing: '0',
        textTransform: 'none',
      },
    ]);
  });

  test("a typography without a line height gets the font's own line at its size", () => {
    expect(assets.typographies[1]).toMatchObject({ name: 'label', lineHeight: String(19 / 16) });
  });
});
