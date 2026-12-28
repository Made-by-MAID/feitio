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
          `day ${hexOf(token)} · night ${hexOf(night_)}`,
          theme.text('ui-small', 'text-soft'),
        ),
      ],
      { layout: flex('column', px(2), [px(0), px(0), px(0), px(0)]) },
    );
    return frame(name, name, [swatch, words], {
      layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    });
  });
  return column('colours', 'Colours', rows, theme);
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
          text('sample', 'Made by hand, with care', theme.text(name, 'text')),
        ],
        { layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]) },
      );
    });
  return column('typography', 'Typography', rows, theme);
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
  return column('spacing', 'Spacing', rows, theme);
}

function shape(theme: Theme): FrameNode {
  const sample = (key: string, label: string, extra: Partial<FrameNode>) =>
    frame(key, label, [text('label', label, theme.text('ui-small-bold', 'text'))], {
      h: 'fix',
      v: 'fix',
      width: 200,
      height: 120,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: 'center',
      }),
      fill: theme.color('surface-top'),
      radius: corners(theme),
      ...extra,
    });
  const row = frame(
    'samples',
    'samples',
    [
      sample('corners', 'radius.* · uneven corners', { stroke: line(theme, theme.color('text')) }),
      sample('lift', 'shadow.lift · lifted paper', {
        stroke: line(theme, theme.color('text')),
        shadows: [theme.shadow('lift')],
      }),
      sample('hairline', 'color.line · hairline', { stroke: line(theme, theme.color('line')) }),
    ],
    { layout: flex('row', theme.num('space.5'), [px(0), px(0), px(12), px(0)]) },
  );
  return column('shape', 'Shape', [row], theme);
}

/**
 * Foundations' pages: the colours (bound to their tokens, so they follow the theme, with the day and
 * night values), the type scale, and the spacing ruler with the corners, line and shadow.
 */
export function foundationPages(
  sets: readonly TokenSet[],
  theme: Theme,
  measure: Measure,
  ctx: ShapeContext,
  pageId: (key: string) => string,
): PagePlan[] {
  const [base, day, night] = sets as [TokenSet, TokenSet, TokenSet | undefined];
  const page = (key: string, name: string, boards: FrameNode[]): PagePlan => {
    let x = 0;
    const shapes = boards.flatMap((design) => {
      const laid = layOut(design, { x, y: 0 }, measure);
      x += laid.box.w + 64;
      return laidToShapes(
        laid,
        ['foundations', key, design.key],
        { parentId: rootId, frameId: rootId, inLayout: false },
        ctx,
      );
    });
    return { id: pageId(key), name, shapes };
  };
  return [
    page('colours', 'Colours', [colours(theme, day, night)]),
    page('typography', 'Typography', [typographies(theme, base)]),
    page('spacing', 'Spacing & shape', [spacing(theme, base), shape(theme)]),
  ];
}
