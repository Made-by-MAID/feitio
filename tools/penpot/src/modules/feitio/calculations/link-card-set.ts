import type { FrameNode } from '../../design/data/node.ts';
import type { ComponentSet } from '../data/component-set.ts';
import type { Icon } from '../data/icon.ts';
import { corners, flex, frame, line, px, text } from './build.ts';
import { iconDesign } from './icon-design.ts';
import type { Theme } from './make-theme.ts';

function card(theme: Theme, arrow: Icon, hover: boolean): FrameNode {
  const inset = theme.num('space.4');
  const title = frame(
    'title',
    'title',
    [
      text('word', 'Agenda', theme.text('h3', 'text')),
      iconDesign(arrow, 32.4, theme.color('text'), { instance: true }),
    ],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: 'space-between',
      }),
    },
  );
  const sentence = text(
    'sentence',
    'O que vem nesta semana: reuniões, prazos e lembretes.',
    theme.text('caption', 'text-soft'),
    { h: 'fill' },
  );
  return frame('card', 'LinkCard', [title, sentence], {
    h: 'fix',
    // 320 in the CSS, line included; the line sits outside the board.
    width: 318,
    layout: flex('column', theme.num('space.2'), [inset, inset, inset, inset]),
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('text')),
    radius: corners(theme),
    ...(hover ? { shadows: [theme.shadow('lift')] } : {}),
  });
}

/** LinkCard: a door to another area, with a title, a sentence and the arrow; at rest and hovered (lifted). */
export function linkCardSet(theme: Theme, arrow: Icon): ComponentSet {
  const variants = ['default', 'hover'].map((state) => ({
    props: [state],
    design: card(theme, arrow, state === 'hover'),
  }));
  return { key: 'link-card', name: 'LinkCard', properties: ['State'], variants, width: 760 };
}
