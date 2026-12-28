import type { FrameNode } from '../../design/data/node.ts';
import type { ComponentSet } from '../data/component-set.ts';
import { corners, flex, frame, line, px, text } from './build.ts';
import type { Theme } from './make-theme.ts';

const options = ['Dia', 'Semana', 'Mês'];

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
