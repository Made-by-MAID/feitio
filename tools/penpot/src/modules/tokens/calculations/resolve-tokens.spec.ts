import { describe, expect, test } from 'bun:test';
import type { PenpotToken } from '../data/token.ts';
import { resolveTokens } from './resolve-tokens.ts';

function t(name: string, type: PenpotToken['type'], value: PenpotToken['value']): PenpotToken {
  return { name, type, value, description: '' };
}

describe('resolveTokens', () => {
  const tokens = [
    t('space.1', 'spacing', '0.25rem'),
    t('radius.a', 'borderRadius', '6px'),
    t('line-height.text', 'number', '1.6'),
    t('color.text', 'color', '#112233'),
    t('color.line', 'color', 'rgba(17, 34, 51, 0.15)'),
    t('color.alias', 'color', '{color.text}'),
    t('font.ui', 'fontFamilies', ['Alegreya Sans']),
    t('font-weight.bold', 'fontWeights', '700'),
    t('font-size.small', 'fontSizes', '1rem'),
    t('shadow.lift', 'shadow', [
      { offsetX: '5', offsetY: '6', blur: '0', spread: '0', color: '{color.line}', inset: false },
    ]),
    t('typography.label', 'typography', {
      fontFamily: ['{font.ui}'],
      fontSize: '{font-size.small}',
      fontWeight: '{font-weight.bold}',
      lineHeight: '{line-height.text}',
      letterSpacing: '-0.5',
    }),
  ];
  const resolved = resolveTokens(tokens, 16);

  test('numbers: rem through the base size, px and plain numbers as they are', () => {
    expect(resolved.get('space.1')).toEqual({ kind: 'number', value: 4 });
    expect(resolved.get('radius.a')).toEqual({ kind: 'number', value: 6 });
    expect(resolved.get('line-height.text')).toEqual({ kind: 'number', value: 1.6 });
    expect(resolved.get('font-weight.bold')).toEqual({ kind: 'number', value: 700 });
  });

  test('colours, also through a reference', () => {
    expect(resolved.get('color.text')).toEqual({
      kind: 'color',
      value: { hex: '#112233', opacity: 1 },
    });
    expect(resolved.get('color.line')).toEqual({
      kind: 'color',
      value: { hex: '#112233', opacity: 0.15 },
    });
    expect(resolved.get('color.alias')).toEqual(resolved.get('color.text'));
  });

  test('font families, shadows and typographies', () => {
    expect(resolved.get('font.ui')).toEqual({ kind: 'family', value: 'Alegreya Sans' });
    expect(resolved.get('shadow.lift')).toEqual({
      kind: 'shadow',
      value: { x: 5, y: 6, blur: 0, spread: 0, color: { hex: '#112233', opacity: 0.15 } },
    });
    expect(resolved.get('typography.label')).toEqual({
      kind: 'typography',
      value: {
        family: 'Alegreya Sans',
        size: 16,
        weight: 700,
        lineHeight: 1.6,
        letterSpacing: -0.5,
      },
    });
  });

  test('a reference to nothing throws, naming it', () => {
    expect(() => resolveTokens([t('a', 'color', '{nope}')], 16)).toThrow('nope');
  });
});
