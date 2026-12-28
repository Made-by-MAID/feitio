import { describe, expect, test } from 'bun:test';
import { makeTheme } from '../../feitio/calculations/make-theme.ts';
import type { ShapeContext } from '../../penpot/data/shape.ts';
import { resolveTokens } from '../../tokens/calculations/resolve-tokens.ts';
import type { PenpotToken, TokenSet } from '../../tokens/data/token.ts';
import { tokensPage } from './tokens-page.ts';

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
  tokens: ['text', 'text-soft', 'surface', 'line', 'accent'].map((n) =>
    t(`color.${n}`, 'color', hex),
  ),
});
const theme = makeTheme(resolveTokens([...base.tokens, ...colours('#111111').tokens], 16));
const ctx: ShapeContext = {
  fileId: 'f',
  fontIds: new Map([['Sans', 'custom-1']]),
  shapeId: (path) => path.join('/'),
  component: () => ({ id: '', mainPath: [] }),
};

describe('tokensPage', () => {
  const page = tokensPage(
    [base, colours('#111111'), colours('#eeeeee')],
    theme,
    (s) => s.length * 8,
    ctx,
    'p',
  );
  const byId = new Map(page.shapes.map((s) => [s.id, s]));

  test('three boards side by side: colours, typography, spacing', () => {
    const tops = page.shapes.filter((s) => s.parentId === '00000000-0000-0000-0000-000000000000');
    expect(tops.map((s) => s.name)).toEqual(['Cores', 'Tipografia', 'Espaços']);
    expect(tops[1]?.x as number).toBeGreaterThan(
      (tops[0]?.x as number) + (tops[0]?.width as number),
    );
  });

  test('a colour swatch is bound to its token and names the day and night values', () => {
    expect(byId.get('tokens/colours/accent/swatch')).toMatchObject({
      appliedTokens: { fill: 'color.accent' },
    });
    const values = byId.get('tokens/colours/accent/words/values') as unknown as {
      content: { children: { children: { children: { text: string }[] }[] }[] };
    };
    expect(values.content.children[0]?.children[0]?.children[0]?.text).toBe(
      'dia #111111 · noite #eeeeee',
    );
  });

  test('a type sample in each typography, a bar as long as each space', () => {
    expect(byId.get('tokens/typography/ui-small/sample')).toMatchObject({
      appliedTokens: { typography: 'typography.ui-small' },
    });
    expect(byId.get('tokens/spacing/space.1/bar')).toMatchObject({ width: 4 });
  });
});
