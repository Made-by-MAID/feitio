import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { type Placeholder, placeholder, placeholderMarkup } from './samples.ts';

const width = 240;
const gaps = ['1', '2', '3', '4', '5', '6', '7'];

/** Three blocks of different widths, so the alignment shows; stretched, they all take the width. */
function blocks(align: string): Placeholder[] {
  const stretch = align === 'stretch';
  return [
    { key: 'one', height: 32, ...(stretch ? {} : { width: 160 }) },
    { key: 'two', height: 32, ...(stretch ? {} : { width: 96 }) },
    { key: 'three', height: 32, ...(stretch ? {} : { width: 200 }) },
  ];
}

function stack(theme: Theme, gap: string, align: string): FrameNode {
  return frame(
    'stack',
    'Stack',
    blocks(align).map((b) => placeholder(theme, b)),
    {
      h: 'fix',
      width,
      layout: flex('column', theme.num(`space.${gap}`), [px(0), px(0), px(0), px(0)], {
        align: align === 'center' ? 'center' : 'start',
      }),
    },
  );
}

/** Stack: pieces one under the other, the space between them a step of the scale (1 to 7); stretched, at the start or centred. */
export function stackSet(theme: Theme): ComponentSet {
  const variants = [...gaps.map((gap) => ['stretch', gap]), ['start', '4'], ['center', '4']].map(
    ([align = 'stretch', gap = '4']) => ({
      props: [gap, align],
      design: stack(theme, gap, align),
    }),
  );
  return { key: 'stack', name: 'Stack', properties: ['Gap', 'Align'], variants, width: 1160 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function stackMarkup([gap = '4', align = 'stretch']: readonly string[]): string {
  const alignAttr = align === 'stretch' ? '' : ` data-align="${align}"`;
  const children = blocks(align).map(placeholderMarkup).join('');
  return `<div class="feitio-stack" data-ref data-gap="${gap}"${alignAttr} style="width: ${width}px">${children}</div>`;
}

function stackSets(kit: Kit) {
  return [stackSet(kit.theme)];
}

function stackReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'stack' ? stackMarkup(props) : undefined;
}

export const stackComponent: ComponentDefinition = {
  name: 'Stack',
  sets: stackSets,
  reference: stackReference,
};
