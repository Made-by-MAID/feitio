import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { type Placeholder, placeholder, placeholderMarkup } from './samples.ts';

const width = 320;
const gaps = ['1', '2', '3', '4', '5', '6', '7'];

/** Four blocks of different sizes, centred on their line; from gap 3 the last one wraps to the next line. */
const wrapping: readonly Placeholder[] = [
  { key: 'one', width: 64, height: 32 },
  { key: 'two', width: 96, height: 24 },
  { key: 'three', width: 48, height: 40 },
  { key: 'four', width: 80, height: 32 },
];

/** Three that fit on one line, to show how the line spreads (between, end). */
const spread: readonly Placeholder[] = wrapping.slice(0, 3);

function blocksFor(justify: string): readonly Placeholder[] {
  return justify === 'start' ? wrapping : spread;
}

function inline(theme: Theme, gap: string, justify: string): FrameNode {
  const space = theme.num(`space.${gap}`);
  return frame(
    'inline',
    'Inline',
    blocksFor(justify).map((b) => placeholder(theme, b)),
    {
      h: 'fix',
      width,
      layout: flex('row', space, [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: justify === 'between' ? 'space-between' : justify === 'end' ? 'end' : 'start',
        // The spread lines fit on one line: they do not wrap, so the line spreads as in the CSS.
        ...(justify === 'start' ? { wrap: true, crossGap: space } : {}),
      }),
    },
  );
}

/** Inline: pieces side by side, centred on their line, wrapping with the same gap between lines (1 to 7); at the start, spread apart or at the end. */
export function inlineSet(theme: Theme): ComponentSet {
  const variants = [...gaps.map((gap) => ['start', gap]), ['between', '3'], ['end', '3']].map(
    ([justify = 'start', gap = '3']) => ({
      props: [gap, justify],
      design: inline(theme, gap, justify),
    }),
  );
  return { key: 'inline', name: 'Inline', properties: ['Gap', 'Justify'], variants, width: 1100 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function inlineMarkup([gap = '3', justify = 'start']: readonly string[]): string {
  const justifyAttr = justify === 'start' ? '' : ` data-justify="${justify}"`;
  const children = blocksFor(justify).map(placeholderMarkup).join('');
  return `<div class="feitio-inline" data-ref data-gap="${gap}"${justifyAttr} style="width: ${width}px">${children}</div>`;
}

function inlineSets(kit: Kit) {
  return [inlineSet(kit.theme)];
}

function inlineReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'inline' ? inlineMarkup(props) : undefined;
}

export const inlineComponent: ComponentDefinition = {
  name: 'Inline',
  sets: inlineSets,
  reference: inlineReference,
};
