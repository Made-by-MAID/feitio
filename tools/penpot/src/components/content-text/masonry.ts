import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import {
  balanceColumns,
  columnsThatFit,
  columnWidth,
  placeholder,
  placeholderMarkup,
} from './samples.ts';

const width = 720;
/** Blocks of different heights, numbered in reading order: down a column, then the next. */
const heights = [96, 48, 72, 120, 48, 88, 64];
const gaps = ['1', '2', '3', '4', '5', '6', '7'];
const minimums: Record<string, string> = {
  narrow: 'measure.column-narrow',
  regular: 'measure.column',
  wide: 'measure.column-wide',
};

function masonry(theme: Theme, gap: string, min: string, max: string): FrameNode {
  const space = theme.num(`space.${gap}`);
  const least = theme.num(minimums[min] ?? 'measure.column').value;
  const count = columnsThatFit(width, least, space.value, max === 'none' ? undefined : Number(max));
  const column = columnWidth(width, count, space.value);
  const columns = balanceColumns(heights, space.value, count).map((blocks, c) =>
    frame(
      `column-${c + 1}`,
      `column ${c + 1}`,
      blocks.map((i) =>
        placeholder(theme, {
          key: `block-${i + 1}`,
          height: heights[i] as number,
          label: String(i + 1),
        }),
      ),
      {
        h: 'fix',
        width: column,
        layout: flex('column', space, [px(0), px(0), px(0), px(0)]),
      },
    ),
  );
  return frame('masonry', 'Masonry', columns, {
    h: 'fix',
    width,
    layout: flex('row', space, [px(0), px(0), px(0), px(0)]),
  });
}

/** Masonry: blocks in columns that fit the width, each right under the one before, none split or stretched; gap 1 to 7, the narrowest column (narrow, regular, wide) and a cap on the columns. */
export function masonrySet(theme: Theme): ComponentSet {
  const variants = [
    ...gaps.map((gap) => [gap, 'regular', 'none']),
    ['4', 'narrow', 'none'],
    ['4', 'wide', 'none'],
    ['4', 'narrow', '3'],
  ].map(([gap = '4', min = 'regular', max = 'none']) => ({
    props: [gap, min, max],
    design: masonry(theme, gap, min, max),
  }));
  return {
    key: 'masonry',
    name: 'Masonry',
    properties: ['Gap', 'Min', 'Max'],
    variants,
    width: 1560,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function masonryMarkup([gap = '4', min = 'regular', max = 'none']: readonly string[]): string {
  const attrs = `${min === 'regular' ? '' : ` data-min="${min}"`}${max === 'none' ? '' : ` data-max="${max}"`}`;
  const blocks = heights
    .map((height, i) => placeholderMarkup({ key: `block-${i + 1}`, height, label: String(i + 1) }))
    .join('');
  return `<div class="feitio-masonry" data-ref data-gap="${gap}"${attrs} style="width: ${width}px">${blocks}</div>`;
}

function masonrySets(kit: Kit) {
  return [masonrySet(kit.theme)];
}

function masonryReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'masonry' ? masonryMarkup(props) : undefined;
}

export const masonryComponent: ComponentDefinition = {
  name: 'Masonry',
  sets: masonrySets,
  reference: masonryReference,
};
