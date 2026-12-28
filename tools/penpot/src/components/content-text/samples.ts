import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';

/**
 * What the layout components (Stack, Inline, Grid, Masonry, Page) are drawn with: placeholder blocks on
 * raised paper, the column arithmetic of Feitio's Grid and Masonry, and the same blocks as HTML.
 */

export type Placeholder = {
  readonly key: string;
  /** Undefined: as wide as its column (fill). */
  readonly width?: number;
  readonly height: number;
  readonly label?: string;
};

/** A placeholder block: raised paper with the hand-cut corners, a number in the middle when it has one. */
export function placeholder(theme: Theme, block: Placeholder): FrameNode {
  return frame(
    block.key,
    block.label ? `block ${block.label}` : 'block',
    block.label ? [text('label', block.label, theme.text('ui-small-bold', 'text-soft'))] : [],
    {
      h: block.width === undefined ? 'fill' : 'fix',
      v: 'fix',
      ...(block.width === undefined ? {} : { width: block.width }),
      height: block.height,
      fill: theme.color('surface-raised'),
      radius: corners(theme),
      ...(block.label
        ? {
            layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
              align: 'center',
              justify: 'center',
            }),
          }
        : {}),
    },
  );
}

/** The same block as HTML, its size inline (a sample only: Feitio's own pages never style inline). */
export function placeholderMarkup(block: Placeholder): string {
  const width = block.width === undefined ? '' : `inline-size: ${block.width}px; `;
  const label = block.label
    ? '; display: flex; align-items: center; justify-content: center; font: var(--feitio-font-weight-bold) var(--feitio-font-size-small) var(--feitio-font-ui); color: var(--feitio-color-text-soft)'
    : '';
  return `<div style="${width}block-size: ${block.height}px; background: var(--feitio-color-surface-raised); border-radius: var(--feitio-radius)${label}">${block.label ?? ''}</div>`;
}

/** How many columns of at least `min` fit in `width` with `gap` between them (one at least), capped at `max`. */
export function columnsThatFit(width: number, min: number, gap: number, max?: number): number {
  const fit = Math.max(1, Math.floor((width + gap) / (min + gap)));
  return max === undefined ? fit : Math.min(fit, max);
}

/** The width of each of `count` columns sharing `width`, rounded down to the hundredth so they never wrap. */
export function columnWidth(width: number, count: number, gap: number): number {
  return Math.floor(((width - (count - 1) * gap) / count) * 100) / 100;
}

/** A column's height: its blocks and the gap between them (the gap under the last block falls at the break). */
function columnHeight(heights: readonly number[], gap: number): number {
  return heights.reduce((sum, h) => sum + h, 0) + Math.max(0, heights.length - 1) * gap;
}

/** Fills columns in order, each as full as `limit` allows. */
function fillColumns(heights: readonly number[], gap: number, limit: number): number[][] {
  const columns: number[][] = [[]];
  heights.forEach((h, i) => {
    const current = columns.at(-1) as number[];
    const heightsIn = current.map((j) => heights[j] as number);
    if (current.length > 0 && columnHeight([...heightsIn, h], gap) > limit) columns.push([i]);
    else current.push(i);
  });
  return columns;
}

/**
 * CSS columns balanced as the browser does: the least height that holds every block in `count` columns,
 * each column filled in order up to it. Answers the indexes of the blocks in each column.
 */
export function balanceColumns(heights: readonly number[], gap: number, count: number): number[][] {
  const candidates = heights
    .flatMap((_, start) =>
      heights.map((_, end) =>
        end >= start ? columnHeight(heights.slice(start, end + 1), gap) : 0,
      ),
    )
    .filter((h) => h > 0)
    .sort((a, b) => a - b);
  const limit =
    candidates.find((h) => fillColumns(heights, gap, h).length <= count) ??
    columnHeight(heights, gap);
  return fillColumns(heights, gap, limit);
}

/**
 * The focus ring as Penpot can draw it: a halo in the colour of the ground fills the offset (and the
 * board's own line, when it has one), the accent is a hard spread beyond it (as `:focus-visible` turns on
 * in the CSS).
 */
export function focusRing(
  theme: Theme,
  options: { lined?: boolean; ground?: string } = {},
): Pick<FrameNode, 'halo' | 'shadows'> {
  const border = options.lined === false ? 0 : theme.num('border.width').value;
  const offset = theme.num('focus.offset').value;
  const width = theme.num('focus.width').value;
  return {
    halo: {
      paint: theme.color(options.ground ?? 'surface'),
      width: px(border + offset),
      style: 'solid',
      align: 'outer',
    },
    shadows: [
      {
        value: {
          x: 0,
          y: 0,
          blur: 0,
          spread: border + offset + width,
          color: theme.color('accent').value,
        },
      },
    ],
  };
}
