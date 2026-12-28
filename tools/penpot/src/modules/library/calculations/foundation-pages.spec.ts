import { describe, expect, test } from 'bun:test';
import { makeTheme } from '../../feitio/calculations/make-theme.ts';
import type { ShapeContext } from '../../penpot/data/shape.ts';
import { resolveTokens } from '../../tokens/calculations/resolve-tokens.ts';
import type { PenpotToken, TokenSet } from '../../tokens/data/token.ts';
import { foundationPages } from './foundation-pages.ts';

function t(
  name: string,
  type: PenpotToken['type'],
  value: PenpotToken['value'],
  description = '',
): PenpotToken {
  return { name, type, value, description };
}
const base: TokenSet = {
  name: 'base',
  tokens: [
    t('font.ui', 'fontFamilies', ['Sans']),
    t('space.1', 'spacing', '0.25rem'),
    ...['3', '5'].map((n) => t(`space.${n}`, 'spacing', '1rem')),
    t('radius.top-left', 'borderRadius', '6px'),
    t('radius.top-right', 'borderRadius', '6px'),
    t('radius.bottom-right', 'borderRadius', '6px'),
    t('radius.bottom-left', 'borderRadius', '6px'),
    t('border.width', 'borderWidth', '1px'),
    t('shadow.lift', 'shadow', [
      { offsetX: '5', offsetY: '6', blur: '0', spread: '0', color: '{color.text}', inset: false },
    ]),
    ...['h2', 'ui-small', 'ui-small-bold'].map((n) =>
      t(
        `typography.${n}`,
        'typography',
        { fontFamily: ['{font.ui}'], fontSize: '16', fontWeight: '700', lineHeight: '1.2' },
        `${n} text`,
      ),
    ),
  ],
};
const colours = (hex: string): TokenSet => ({
  name: 'casa/day',
  tokens: ['text', 'text-soft', 'surface', 'surface-top', 'line', 'accent'].map((n) =>
    t(`color.${n}`, 'color', hex),
  ),
});
const theme = makeTheme(resolveTokens([...base.tokens, ...colours('#111111').tokens], 16), () => ({
  ascent: 0.9,
  descent: 0.3,
}));
const ctx: ShapeContext = {
  fileId: 'f',
  fontIds: new Map([['Sans', 'custom-1']]),
  shapeId: (path) => path.join('/'),
  component: () => ({ id: '', fileId: 'f', mainPath: [] }),
  shapeIdIn: (_, path) => path.join('/'),
};

describe('foundationPages', () => {
  const pages = foundationPages(
    [base, colours('#111111'), colours('#eeeeee')],
    theme,
    (s) => s.length * 8,
    ctx,
    (k) => `page:${k}`,
  );
  const byId = new Map(pages.flatMap((p) => p.shapes).map((s) => [s.id, s]));

  test('three pages: colours, typography, spacing and shape side by side', () => {
    expect(pages.map((p) => [p.id, p.name])).toEqual([
      ['page:colours', 'Colours'],
      ['page:typography', 'Typography'],
      ['page:spacing', 'Spacing & shape'],
    ]);
    const tops =
      pages[2]?.shapes.filter((s) => s.parentId === '00000000-0000-0000-0000-000000000000') ?? [];
    expect(tops.map((s) => s.name)).toEqual(['Spacing', 'Shape']);
    expect(tops[1]?.x as number).toBeGreaterThan(
      (tops[0]?.x as number) + (tops[0]?.width as number),
    );
  });

  test('a colour swatch is bound to its token and names the day and night values', () => {
    expect(byId.get('foundations/colours/colours/accent/swatch')).toMatchObject({
      appliedTokens: { fill: 'color.accent' },
    });
    const values = byId.get('foundations/colours/colours/accent/words/values') as unknown as {
      content: { children: { children: { children: { text: string }[] }[] }[] };
    };
    expect(values.content.children[0]?.children[0]?.children[0]?.text).toBe(
      'day #111111 · night #eeeeee',
    );
  });

  test('a type sample in each typography, a bar as long as each space, the lifted shadow', () => {
    expect(byId.get('foundations/typography/typography/ui-small/sample')).toMatchObject({
      appliedTokens: { typography: 'typography.ui-small' },
    });
    expect(byId.get('foundations/spacing/spacing/space.1/bar')).toMatchObject({ width: 4 });
    expect(byId.get('foundations/spacing/shape/samples/lift')).toMatchObject({
      appliedTokens: { shadow: 'shadow.lift' },
    });
  });
});
