import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { columnsThatFit, columnWidth, placeholder, placeholderMarkup } from './samples.ts';

const width = 720;
const items = 6;
const gaps = ['1', '2', '3', '4', '5', '6', '7'];
const minimums: Record<string, string> = {
  narrow: 'measure.column-narrow',
  regular: 'measure.column',
  wide: 'measure.column-wide',
};

/** Feitio's auto-fit columns: as many of at least `min` as fit, sharing the width; a missing item leaves its cell empty. */
function grid(theme: Theme, gap: string, min: string): FrameNode {
  const space = theme.num(`space.${gap}`);
  const least = theme.num(minimums[min] ?? 'measure.column').value;
  // auto-fit collapses the tracks no item takes, so fewer items than columns share the whole width.
  const count = Math.min(items, columnsThatFit(width, least, space.value));
  const column = columnWidth(width, count, space.value);
  return frame(
    'grid',
    'Grid',
    Array.from({ length: items }, (_, i) =>
      placeholder(theme, { key: `cell-${i + 1}`, width: column, height: 48 }),
    ),
    {
      h: 'fix',
      width,
      layout: flex('row', space, [px(0), px(0), px(0), px(0)], { wrap: true, crossGap: space }),
    },
  );
}

/** Grid: columns that fit the width (narrow 10rem, regular 15rem, wide 20rem at the least), with a step of the scale between them (1 to 7). */
export function gridSet(theme: Theme): ComponentSet {
  const variants = [...gaps.map((gap) => [gap, 'regular']), ['4', 'narrow'], ['4', 'wide']].map(
    ([gap = '4', min = 'regular']) => ({ props: [gap, min], design: grid(theme, gap, min) }),
  );
  return { key: 'grid', name: 'Grid', properties: ['Gap', 'Min'], variants, width: 1560 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function gridMarkup([gap = '4', min = 'regular']: readonly string[]): string {
  const minAttr = min === 'regular' ? '' : ` data-min="${min}"`;
  const cells = Array.from({ length: items }, (_, i) =>
    placeholderMarkup({ key: `cell-${i + 1}`, height: 48 }),
  ).join('');
  return `<div class="feitio-grid" data-ref data-gap="${gap}"${minAttr} style="width: ${width}px">${cells}</div>`;
}

function gridSets(kit: Kit) {
  return [gridSet(kit.theme)];
}

function gridReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'grid' ? gridMarkup(props) : undefined;
}

export const gridComponent: ComponentDefinition = {
  name: 'Grid',
  sets: gridSets,
  reference: gridReference,
};
