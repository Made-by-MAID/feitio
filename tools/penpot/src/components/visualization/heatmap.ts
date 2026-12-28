import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, Paint } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { mixPaint } from '../feedback-status/mix-paint.ts';
import {
  columnSpans,
  type HeatmapSample,
  heatmapMarkup,
  heatmaps,
  levelOf,
  type Tone,
} from './heatmap-data.ts';

const width = 360;
const none = [px(0), px(0), px(0), px(0)] as [
  ReturnType<typeof px>,
  ReturnType<typeof px>,
  ReturnType<typeof px>,
  ReturnType<typeof px>,
];

/** A square's ground: the line colour when empty, the states, and the ink scale (low: soft ink half on the paper). */
function squareGround(theme: Theme, tone: Tone): Paint {
  if (tone === 'empty') return theme.color('line');
  if (tone === 'low') return mixPaint(theme.color('text-soft'), 0.5, theme.color('surface'));
  if (tone === 'mid') return theme.color('text-soft');
  if (tone === 'high') return theme.color('text');
  return theme.color(tone);
}

/** A square of size.square, its corners a third of Feitio's, with the inset hairline of the line colour. */
function square(theme: Theme, key: string, tone: Tone): FrameNode {
  const size = theme.num('size.square').value;
  return frame(key, tone, [], {
    h: 'fix',
    v: 'fix',
    width: size,
    height: size,
    fill: squareGround(theme, tone),
    stroke: {
      paint: theme.color('line'),
      width: theme.num('border.width'),
      style: 'solid',
      align: 'inner',
    },
    radius: ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map((c) =>
      px(theme.num(`radius.${c}`).value / 3),
    ) as unknown as FrameNode['radius'],
  });
}

/** The legend: a swatch and the words of each level, soft, wrapping. */
function legend(theme: Theme, sample: HeatmapSample, top: number): FrameNode {
  return frame(
    'legend',
    'legend',
    sample.levels.map((level) =>
      frame(
        level.id,
        level.label,
        [
          square(theme, 'swatch', level.tone),
          text('words', level.label, theme.text('ui-small', 'text-soft')),
        ],
        {
          layout: flex('row', theme.num('space.1'), none, { align: 'center' }),
        },
      ),
    ),
    {
      h: 'fix',
      width,
      margin: [top, 0, 0, 0],
      layout: flex('row', theme.num('space.3'), none, {
        wrap: true,
        crossGap: theme.num('space.1'),
      }),
    },
  );
}

/** The grid of squares: the row labels in a column as wide as the widest, the month over its weeks, the squares space.1 apart. */
function squares(theme: Theme, sample: HeatmapSample): FrameNode {
  const gap = theme.num('space.1');
  const size = theme.num('size.square').value;
  const labelStyle = theme.text('tag-medium', 'text-soft');
  const headerHeight = Math.round(labelStyle.size * labelStyle.lineHeight);
  const labels = frame(
    'labels',
    'row labels',
    [
      frame('corner', 'corner', [], { v: 'fix', height: headerHeight }),
      ...sample.rows.map((label, r) =>
        frame(`row-${r}`, label || 'row', label ? [text('label', label, labelStyle)] : [], {
          v: 'fix',
          height: size,
          layout: flex('row', px(0), [px(0), gap, px(0), px(0)], { align: 'center' }),
        }),
      ),
    ],
    { layout: flex('column', gap, none) },
  );
  const header = frame(
    'columns',
    'column labels',
    columnSpans(sample.columns).map((s, i) =>
      frame(`column-${i}`, s.label, [text('label', s.label, labelStyle)], {
        h: 'fix',
        v: 'fix',
        width: s.span * size + (s.span - 1) * gap.value,
        height: headerHeight,
        clip: true,
      }),
    ),
    { layout: flex('row', gap, none) },
  );
  const rows = sample.cells.map((row, r) =>
    frame(
      `cells-${r}`,
      `row ${r + 1}`,
      row.map((id, c) => square(theme, `cell-${c}`, levelOf(sample, id).tone)),
      { layout: flex('row', gap, none) },
    ),
  );
  return frame(
    'table',
    'table',
    [labels, frame('grid', 'grid', [header, ...rows], { layout: flex('column', gap, none) })],
    { layout: flex('row', gap, none) },
  );
}

/** A cell of the matrix: its number on its shade (in the paper's colour on the dark ones), centred. */
function matrixCell(theme: Theme, key: string, words: string, tone: Tone | 'head'): FrameNode {
  const dark =
    tone === 'mid' || tone === 'high' || tone === 'ok' || tone === 'warn' || tone === 'error';
  const style =
    tone === 'head'
      ? theme.text('tag', 'text-soft')
      : tone === 'empty'
        ? theme.text('tag-medium', 'text-soft')
        : dark
          ? { ...theme.text('tag', 'surface'), weight: 800, typography: undefined }
          : theme.text('tag-medium', 'text');
  // An empty cell shows a soft dot; its ground is the page's (the hairlines show between the cells).
  const ground =
    tone === 'head' || tone === 'empty'
      ? theme.color('surface')
      : tone === 'low'
        ? mixPaint(theme.color('text-soft'), 0.3, theme.color('surface'))
        : squareGround(theme, tone);
  const inset = theme.num('space.1');
  const side = theme.num('space.2');
  return frame(
    key,
    words || '·',
    words || tone === 'empty' ? [text('value', words || '·', style)] : [],
    {
      h: 'fill',
      v: 'fix',
      height: Math.round(style.size * style.lineHeight) + 2 * inset.value,
      ...(tone === 'head' ? {} : { minW: 2.75 * theme.num('font-size.small').value - 1 }),
      fill: ground,
      layout: flex('row', px(0), [inset, side, inset, side], {
        align: 'center',
        justify: 'center',
      }),
    },
  );
}

/** The matrix: column by column (each as wide as its widest cell), the hairlines of the collapsed borders between the cells. */
function matrix(theme: Theme, sample: HeatmapSample): FrameNode {
  const line = theme.num('border.width');
  const head = frame(
    'labels',
    'row labels',
    [
      matrixCell(theme, 'corner', '', 'head'),
      ...sample.rows.map((r, i) => matrixCell(theme, `row-${i}`, r, 'head')),
    ],
    { layout: flex('column', line, none) },
  );
  const columns = sample.columns.map((label, c) =>
    frame(
      `column-${c}`,
      label,
      [
        matrixCell(theme, 'head', label, 'head'),
        ...sample.rows.map((_, r) =>
          matrixCell(
            theme,
            `cell-${r}`,
            sample.values?.[r]?.[c] ?? '',
            levelOf(sample, sample.cells[r]?.[c] as string).tone,
          ),
        ),
      ],
      { layout: flex('column', line, none) },
    ),
  );
  return frame('table', 'table', [head, ...columns], {
    fill: theme.color('line'),
    layout: flex('row', line, [line, line, line, line]),
  });
}

function heatmap(theme: Theme, kind: string): FrameNode {
  const sample = heatmaps[kind] as HeatmapSample;
  const values = sample.values !== undefined;
  // The table and its caption sit space.3 above the legend; the squares' table is pulled out by its
  // spacing (margin: -space.1), which the caption's padding (space.2) makes up for less one space.1.
  const space = theme.num('space.3').value;
  const pulled = space - theme.num('space.1').value;
  const caption = text('caption', sample.caption, theme.text('tag-medium', 'text'), {
    margin: values
      ? [theme.num('space.2').value, 0, 0, theme.num('space.1').value]
      : [pulled, 0, 0, 0],
  });
  return frame(
    'heatmap',
    'Heatmap',
    [
      values ? matrix(theme, sample) : squares(theme, sample),
      caption,
      legend(theme, sample, values ? space : pulled),
    ],
    { h: 'fix', width, layout: flex('column', px(0), none) },
  );
}

/** Heatmap: a value over fixed positions, small and representative: an ink intensity scale (weeks by days), states (jobs by night), and a matrix that writes its numbers. */
export function heatmapSet(theme: Theme): ComponentSet {
  const variants = Object.keys(heatmaps).map((kind) => ({
    props: [kind],
    design: heatmap(theme, kind),
  }));
  return { key: 'heatmap', name: 'Heatmap', properties: ['Kind'], variants, width: 1200 };
}

function heatmapReference(
  setKey: string,
  [kind = 'intensity']: readonly string[],
): string | undefined {
  if (setKey !== 'heatmap') return undefined;
  return heatmapMarkup(heatmaps[kind] as HeatmapSample).replace(
    'data-ref',
    `data-ref style="width: ${width}px"`,
  );
}

export const heatmapComponent: ComponentDefinition = {
  name: 'Heatmap',
  sets: (kit: Kit) => [heatmapSet(kit.theme)],
  reference: heatmapReference,
};
