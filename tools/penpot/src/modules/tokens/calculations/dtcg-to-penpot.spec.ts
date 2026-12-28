import { describe, expect, test } from 'bun:test';
import type { DtcgToken } from '../data/token.ts';
import { dtcgToPenpot } from './dtcg-to-penpot.ts';

function token(path: string, type: string, value: unknown, description = ''): DtcgToken {
  return { path: path.split('.'), type, value, description };
}

describe('dtcgToPenpot', () => {
  test('an opaque OKLCH colour becomes a hex, a translucent one an rgba()', () => {
    expect(
      dtcgToPenpot(
        token('color.text', 'color', { colorSpace: 'oklch', components: [1, 0, 0] }, 'Main text.'),
      ),
    ).toEqual({
      name: 'color.text',
      type: 'color',
      value: '#ffffff',
      description: 'Main text.',
    });
    expect(
      dtcgToPenpot(
        token('color.line', 'color', { colorSpace: 'oklch', components: [0, 0, 0], alpha: 0.15 }),
      )?.value,
    ).toBe('rgba(0, 0, 0, 0.15)');
  });

  test('dimensions keep their unit, typed by the group they belong to', () => {
    const rem = { value: 0.25, unit: 'rem' };
    expect(dtcgToPenpot(token('space.1', 'dimension', rem))).toMatchObject({
      type: 'spacing',
      value: '0.25rem',
    });
    expect(dtcgToPenpot(token('inset.word', 'dimension', rem))).toMatchObject({ type: 'spacing' });
    expect(dtcgToPenpot(token('measure.reading', 'dimension', rem))).toMatchObject({
      type: 'sizing',
    });
    expect(dtcgToPenpot(token('size.square', 'dimension', rem))).toMatchObject({ type: 'sizing' });
    expect(dtcgToPenpot(token('font-size.body', 'dimension', rem))).toMatchObject({
      type: 'fontSizes',
    });
    const px = { value: 6, unit: 'px' };
    expect(dtcgToPenpot(token('radius.top-left', 'dimension', px))).toMatchObject({
      type: 'borderRadius',
      value: '6px',
    });
    expect(dtcgToPenpot(token('border.width', 'dimension', px))).toMatchObject({
      type: 'borderWidth',
      value: '6px',
    });
    expect(dtcgToPenpot(token('focus.width', 'dimension', px))).toMatchObject({
      type: 'borderWidth',
    });
    expect(dtcgToPenpot(token('focus.offset', 'dimension', px))).toMatchObject({
      type: 'dimension',
    });
  });

  test('fonts: the first family only (the one Penpot has), weights and line heights as strings', () => {
    expect(
      dtcgToPenpot(token('font.ui', 'fontFamily', ['Alegreya Sans', 'Gill Sans', 'sans-serif'])),
    ).toMatchObject({
      type: 'fontFamilies',
      value: ['Alegreya Sans'],
    });
    expect(dtcgToPenpot(token('font-weight.bold', 'fontWeight', 700))).toMatchObject({
      type: 'fontWeights',
      value: '700',
    });
    expect(dtcgToPenpot(token('line-height.text', 'number', 1.6))).toMatchObject({
      type: 'number',
      value: '1.6',
    });
  });

  test('a shadow keeps its reference to the colour token', () => {
    const value = {
      color: '{color.shadow}',
      offsetX: { value: 5, unit: 'px' },
      offsetY: { value: 6, unit: 'px' },
      blur: { value: 0, unit: 'px' },
      spread: { value: 0, unit: 'px' },
    };
    expect(dtcgToPenpot(token('shadow.lift', 'shadow', value))?.value).toEqual([
      { offsetX: '5', offsetY: '6', blur: '0', spread: '0', color: '{color.shadow}', inset: false },
    ]);
  });

  test('what Penpot has no type for (durations, easings) is left out', () => {
    expect(
      dtcgToPenpot(token('duration.place', 'duration', { value: 260, unit: 'ms' })),
    ).toBeUndefined();
    expect(
      dtcgToPenpot(token('easing.place', 'cubicBezier', [0.2, 0.9, 0.3, 1.25])),
    ).toBeUndefined();
    expect(
      dtcgToPenpot(token('color.odd', 'color', { colorSpace: 'srgb', components: [1, 1, 1] })),
    ).toBeUndefined();
  });

  test('a typography: families as a list, the line of the font when it has none', () => {
    const value = {
      fontFamily: '{font.ui}',
      fontSize: '{font-size.small}',
      fontWeight: '{font-weight.bold}',
    };
    expect(dtcgToPenpot(token('typography.label', 'typography', value))?.value).toEqual({
      fontFamily: ['{font.ui}'],
      fontSize: '{font-size.small}',
      fontWeight: '{font-weight.bold}',
      lineHeight: '1.2',
    });
    const spaced = {
      ...value,
      lineHeight: '{line-height.heading}',
      letterSpacing: { value: -0.055, unit: 'rem' },
    };
    expect(dtcgToPenpot(token('typography.h1', 'typography', spaced))?.value).toMatchObject({
      lineHeight: '{line-height.heading}',
      letterSpacing: '-0.055rem',
    });
  });
});
