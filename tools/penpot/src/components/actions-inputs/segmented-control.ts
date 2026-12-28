import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

const options = ['Day', 'Week', 'Month'];

function segmented(theme: Theme, pressed: number): FrameNode {
  // The pressed button's corners: the cut corner less the 2px of room around it, as in the CSS.
  const inner = px(theme.num('radius.top-left').value - 2);
  const inset = theme.num('inset.word');
  return frame(
    'segmented',
    'SegmentedControl',
    options.map((word, i) =>
      frame(
        `option-${i + 1}`,
        word,
        [text('word', word, theme.text('segmented', i === pressed ? 'surface' : 'text'))],
        {
          layout: flex('row', px(0), [px(0), inset, px(0), inset], { align: 'center' }),
          minH: 28,
          radius: [inner, inner, inner, inner],
          ...(i === pressed ? { fill: theme.color('text') } : {}),
        },
      ),
    ),
    {
      layout: flex('row', px(2), [px(2), px(2), px(2), px(2)], { align: 'center' }),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
    },
  );
}

/** SegmentedControl: one choice among a few, the pressed one inked; which one is pressed. */
export function segmentedSet(theme: Theme): ComponentSet {
  const variants = options.map((_, i) => ({ props: [String(i + 1)], design: segmented(theme, i) }));
  return {
    key: 'segmented-control',
    name: 'SegmentedControl',
    properties: ['Pressed'],
    variants,
    width: 760,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function segmentedMarkup([pressed]: readonly string[]): string {
  const buttons = ['Day', 'Week', 'Month']
    .map(
      (word, i) =>
        `<button type="button" aria-pressed="${String(i + 1) === pressed}">${word}</button>`,
    )
    .join('');
  return `<div class="feitio-segmented" data-ref role="group">${buttons}</div>`;
}

function segmentedControlSets(kit: Kit) {
  return [segmentedSet(kit.theme)];
}

function segmentedControlReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'segmented-control' ? segmentedMarkup(props) : undefined;
}

export const segmentedControlComponent: ComponentDefinition = {
  name: 'SegmentedControl',
  sets: segmentedControlSets,
  reference: segmentedControlReference,
};
