import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup, liftStyle } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './focus-ring.ts';

function card(theme: Theme, arrow: Icon, state: string): FrameNode {
  const inset = theme.num('space.4');
  const title = frame(
    'title',
    'title',
    [
      text('word', 'Schedule', theme.text('ui-h3-bold', 'text')),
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
    'What is coming this week: meetings, deadlines and reminders.',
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
    ...(state === 'hover' ? { shadows: [theme.shadow('lift')] } : {}),
    ...(state === 'focus' ? focusRing(theme) : {}),
  });
}

/** LinkCard: a door to another area, with a title, a sentence and the arrow; at rest, hovered (lifted), focused. */
export function linkCardSet(theme: Theme, arrow: Icon): ComponentSet {
  const variants = ['default', 'hover', 'focus'].map((state) => ({
    props: [state],
    design: card(theme, arrow, state),
  }));
  return { key: 'link-card', name: 'LinkCard', properties: ['State'], variants, width: 760 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function stateStyle(state: string | undefined): string {
  if (state === 'hover') return `; ${liftStyle}`;
  if (state === 'focus') return `; ${focusStyle}`;
  return '';
}

function linkCardMarkup([state]: readonly string[]): string {
  return `<a class="feitio-link-card" href="#" data-ref style="width: 320px${stateStyle(state)}"><strong>Schedule${iconMarkup('chevron-right')}</strong><span>What is coming this week: meetings, deadlines and reminders.</span></a>`;
}

function linkCardSets(kit: Kit) {
  return [linkCardSet(kit.theme, kit.icon('chevron-right'))];
}

function linkCardReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'link-card' ? linkCardMarkup(props) : undefined;
}

export const linkCardComponent: ComponentDefinition = {
  name: 'LinkCard',
  sets: linkCardSets,
  reference: linkCardReference,
};
