import { layOut, type Measure } from '../../design/calculations/lay-out.ts';
import type { DesignNode, FrameNode } from '../../design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../feitio/calculations/build.ts';
import type { Theme } from '../../feitio/calculations/make-theme.ts';
import { laidToShapes } from '../../penpot/calculations/laid-to-shapes.ts';
import { rootId, type ShapeContext } from '../../penpot/data/shape.ts';
import type { PenpotToken, TokenSet } from '../../tokens/data/token.ts';
import type { PagePlan } from '../data/library.ts';

function column(key: string, title: string, rows: DesignNode[], theme: Theme): FrameNode {
  const pad = theme.num('space.5');
  return frame(key, title, [text('title', title, theme.text('h2', 'text')), ...rows], {
    layout: flex('column', theme.num('space.3'), [pad, pad, pad, pad]),
    fill: theme.color('surface'),
    radius: corners(theme),
  });
}

function hexOf(token?: PenpotToken): string {
  return typeof token?.value === 'string' ? token.value : '';
}

function colours(theme: Theme, day: TokenSet, night?: TokenSet): FrameNode {
  const rows = day.tokens.map((token) => {
    const name = token.name.replace(/^color\./, '');
    const swatch = frame('swatch', name, [], {
      h: 'fix',
      v: 'fix',
      width: 56,
      height: 40,
      fill: theme.color(name),
      stroke: line(theme, theme.color('line')),
      radius: corners(theme),
    });
    const night_ = night?.tokens.find((t) => t.name === token.name);
    const words = frame(
      'words',
      'words',
      [
        text('name', token.name, theme.text('ui-small-bold', 'text')),
        text(
          'values',
          `dia ${hexOf(token)} · noite ${hexOf(night_)}`,
          theme.text('ui-small', 'text-soft'),
        ),
      ],
      { layout: flex('column', px(2), [px(0), px(0), px(0), px(0)]) },
    );
    return frame(name, name, [swatch, words], {
      layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    });
  });
  return column('colours', 'Cores', rows, theme);
}

function typographies(theme: Theme, base: TokenSet): FrameNode {
  const rows = base.tokens
    .filter((token) => token.type === 'typography')
    .map((token) => {
      const name = token.name.replace(/^typography\./, '');
      return frame(
        name,
        name,
        [
          text('name', `${token.name} — ${token.description}`, theme.text('ui-small', 'text-soft')),
          text('sample', 'Feito à mão, com cuidado', theme.text(name, 'text')),
        ],
        { layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]) },
      );
    });
  return column('typography', 'Tipografia', rows, theme);
}

function spacing(theme: Theme, base: TokenSet): FrameNode {
  const rows = base.tokens
    .filter((token) => token.name.startsWith('space.'))
    .map((token) => {
      const size = theme.num(token.name).value;
      const bar = frame('bar', token.name, [], {
        h: 'fix',
        v: 'fix',
        width: size,
        height: 16,
        fill: theme.color('accent'),
      });
      return frame(
        token.name,
        token.name,
        [
          text(
            'name',
            `${token.name} · ${String(token.value)} · ${size}px`,
            theme.text('ui-small', 'text'),
          ),
          bar,
        ],
        { layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]) },
      );
    });
  return column('spacing', 'Espaços', rows, theme);
}

/** The Tokens page: the colours (bound to their tokens, so they follow the theme), the type scale and the spacing ruler. */
export function tokensPage(
  sets: readonly TokenSet[],
  theme: Theme,
  measure: Measure,
  ctx: ShapeContext,
  pageId: string,
): PagePlan {
  const [base, day, night] = sets as [TokenSet, TokenSet, TokenSet | undefined];
  let x = 0;
  const shapes = [
    colours(theme, day, night),
    typographies(theme, base),
    spacing(theme, base),
  ].flatMap((design) => {
    const laid = layOut(design, { x, y: 0 }, measure);
    x += laid.box.w + 64;
    return laidToShapes(
      laid,
      ['tokens', design.key],
      { parentId: rootId, frameId: rootId, inLayout: false },
      ctx,
    );
  });
  return { id: pageId, name: 'Tokens', shapes };
}
