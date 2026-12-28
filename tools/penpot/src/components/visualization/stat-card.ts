import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle, liftStyle } from '../../modules/render/calculations/markup.ts';
import { focusRing } from '../feedback-status/focus-ring.ts';
import { bone, restingBone } from '../feedback-status/skeleton.ts';
import { rail } from './progress-bar.ts';

const card = {
  label: 'Posts this month',
  value: '7',
  of: 'of 8',
  change: '2 more than November',
  goal: 7 / 8,
};
const states = ['neutral', 'better', 'worse', 'goal', 'hover', 'focus', 'loading'];
const trends: Record<string, string> = { better: 'ok', worse: 'error' };

/** 260 wide in the reference, line included; its content inside the space.4 padding. */
const outer = 260;

/** The number, h1 and heavy on a line of 1, and "of 8" small and soft on its baseline. */
function value(theme: Theme): FrameNode {
  const big = {
    ...theme.text('h1', 'text'),
    lineHeight: 1,
    letterSpacing: 0,
    typography: undefined,
  };
  const small = { ...theme.text('ui-small', 'text-soft'), lineHeight: 1, typography: undefined };
  // On the number's baseline (measured in Chrome: 22.5px down a line of 44), after a space.
  return frame(
    'value',
    'value',
    [text('number', card.value, big), text('of', card.of, small, { margin: [22.5, 0, 0, 3.6] })],
    { layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

function loadingBones(theme: Theme, inner: number): DesignNode[] {
  const line = 0.8 * theme.num('font-size.body').value;
  return [
    bone(theme, 'bone-0', { h: 'fix', width: inner * 0.6, height: line }),
    bone(theme, 'bone-1', {
      h: 'fix',
      width: inner * 0.3,
      height: theme.num('font-size.h1').value,
    }),
    bone(theme, 'bone-2', { h: 'fix', width: inner * 0.7, height: line }),
  ];
}

function statCard(theme: Theme, state: string): FrameNode {
  const block = theme.num('space.3');
  const inline = theme.num('space.4');
  const inner = outer - 2 * theme.num('border.width').value - 2 * inline.value;
  const words = theme.text('caption', 'text-soft');
  const children: DesignNode[] =
    state === 'loading'
      ? loadingBones(theme, inner)
      : [
          text('label', card.label, words),
          value(theme),
          ...(state === 'goal'
            ? [rail(theme, inner, theme.num('space.2').value, { share: card.goal, ink: 'text' })]
            : [
                text('change', card.change, {
                  ...theme.text('caption', trends[state] ?? 'text-soft'),
                  weight: 700,
                  typography: undefined,
                }),
              ]),
        ];
  return frame('stat', 'StatCard', children, {
    h: 'fix',
    width: outer - 2 * theme.num('border.width').value,
    layout: flex('column', theme.num('space.2'), [block, inline, block, inline]),
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color(state === 'hover' ? 'text' : 'line')),
    radius: corners(theme),
    ...(state === 'hover' ? { shadows: [theme.shadow('lift')] } : {}),
    ...(state === 'focus' ? focusRing(theme, true) : {}),
  });
}

/** StatCard: one number that matters, its label above and the change under it (plain, better, worse) or a goal's bar; as a link under the pointer or focused; loading, a Skeleton's bones. */
export function statCardSet(theme: Theme): ComponentSet {
  const variants = states.map((state) => ({ props: [state], design: statCard(theme, state) }));
  return { key: 'stat-card', name: 'StatCard', properties: ['State'], variants, width: 1200 };
}

// The HTML Feitio renders for each variant (StatCard.astro); the hover as the CSS it turns on, without
// the step up and to the left it takes (a variant cannot move).

function statCardReference(
  setKey: string,
  [state = 'neutral']: readonly string[],
): string | undefined {
  if (setKey !== 'stat-card') return undefined;
  const size = `width: ${outer}px`;
  if (state === 'loading')
    return `<div class="feitio-stat" data-ref data-state="loading" style="${size}"><div class="feitio-skeleton" data-shape="text" role="status"><span class="feitio-visually-hidden">Loading…</span>${restingBone.repeat(3)}</div></div>`;
  const link = state === 'hover' || state === 'focus';
  const element = link ? 'a' : 'div';
  const style =
    state === 'hover'
      ? `; border-color: var(--feitio-color-text); ${liftStyle}`
      : state === 'focus'
        ? `; ${focusStyle}`
        : '';
  const trend = trends[state] ? ` data-trend="${state}"` : '';
  const after =
    state === 'goal'
      ? `<div class="feitio-progress" role="progressbar" aria-label="Posts this month 7 of 8" aria-valuemin="0" aria-valuemax="8" aria-valuenow="7"><span class="rail"><svg class="fill" aria-hidden="true" focusable="false"><rect height="100%" width="${card.goal * 100}%" /></svg></span></div>`
      : `<span class="change"${trend}>${card.change}</span>`;
  return `<${element} class="feitio-stat" data-ref${link ? ' href="#"' : ''} style="${size}${style}"><span class="label">${card.label}</span><span class="value">${card.value}<span class="of"> ${card.of}</span></span>${after}</${element}>`;
}

export const statCardComponent: ComponentDefinition = {
  name: 'StatCard',
  sets: (kit: Kit) => [statCardSet(kit.theme)],
  reference: statCardReference,
};
