import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, PathNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { none, outlineRing, restyle } from '../navigation/parts.ts';

const words =
  'Reminders go out at the local time of the place you set in Settings. Change it there and every reminder follows.';
/** The bubble's point: as tall as the gap to the "i", twice as wide, 6px in from the bubble's edge. */
const gap = 6;

/** The "i": a plain outlined circle, soft at rest, in ink when hovered or open, ringed with the keyboard on it. */
function trigger(theme: Theme, state: string): FrameNode {
  const inked = state === 'hover' || state === 'open';
  const ink = inked ? 'text' : 'text-soft';
  const half = px(8);
  return frame(
    'i',
    'InfoTip',
    [text('letter', 'i', restyle(theme.text('ui-small-bold', ink), { size: 11, lineHeight: 1 }))],
    {
      h: 'fix',
      v: 'fix',
      // 1.125rem with its line, which sits outside the board.
      width: 16,
      height: 16,
      layout: flex('row', px(0), none(), { align: 'center', justify: 'center' }),
      stroke: line(theme, theme.color(ink)),
      radius: [half, half, half, half],
      ...(state === 'focus' ? outlineRing(theme, theme.num('border.width').value) : {}),
    },
  );
}

/** The point toward the "i": up when the bubble is below it, down when above. */
function point(theme: Theme, up: boolean): PathNode {
  return {
    kind: 'path',
    key: 'point',
    name: 'point',
    d: up ? `M0 ${gap} L${gap} 0 L${2 * gap} ${gap} Z` : `M0 0 L${2 * gap} 0 L${gap} ${gap} Z`,
    h: 'fix',
    v: 'fix',
    width: 2 * gap,
    height: gap,
    fill: theme.color('text'),
    margin: [0, 0, 0, gap],
  };
}

/** The bubble: ink with words in the page's colour, at most 18rem, its point toward the "i". */
function bubble(theme: Theme, side: string): FrameNode {
  const body = frame(
    'bubble',
    'bubble',
    [
      text(
        'words',
        words,
        restyle(theme.text('ui-small', 'surface'), { size: 14.4, lineHeight: 1.4 }),
        { h: 'fill' },
      ),
    ],
    {
      h: 'fill',
      layout: flex('column', px(0), [
        theme.num('space.2'),
        theme.num('space.3'),
        theme.num('space.2'),
        theme.num('space.3'),
      ]),
      fill: theme.color('text'),
      radius: corners(theme),
    },
  );
  const below = side === 'below';
  return frame(
    'tip',
    'InfoTip bubble',
    below ? [point(theme, true), body] : [body, point(theme, false)],
    {
      h: 'fix',
      width: 288,
      layout: flex('column', px(0), none()),
    },
  );
}

/** The "i" in each state: at rest, hovered, open (its bubble showing), with the keyboard on it. */
export function infoTipSet(theme: Theme): ComponentSet {
  const variants = ['rest', 'hover', 'open', 'focus'].map((state) => ({
    props: [state],
    design: trigger(theme, state),
  }));
  return { key: 'infotip', name: 'InfoTip', properties: ['State'], variants, width: 400 };
}

/** The bubble below the "i" (its point up) or above it (its point down). */
export function infoTipBubbleSet(theme: Theme): ComponentSet {
  const variants = ['below', 'above'].map((side) => ({
    props: [side],
    design: bubble(theme, side),
  }));
  return {
    key: 'infotip-bubble',
    name: 'InfoTip bubble',
    properties: ['Side'],
    variants,
    width: 800,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function triggerMarkup([state]: readonly string[]): string {
  const attrs = [
    state === 'open' ? ' data-open' : '',
    state === 'hover'
      ? ' style="color: var(--feitio-color-text); border-color: var(--feitio-color-text)"'
      : '',
    state === 'focus' ? ` style="${focusStyle}"` : '',
  ].join('');
  return `<span class="feitio-infotip"><button type="button" data-ref aria-label="About time zone"${attrs}>i</button></span>`;
}

function bubbleMarkup([side]: readonly string[]): string {
  const above = side === 'above';
  const pad = above ? 'padding-bottom' : 'padding-top';
  return `<div data-ref style="display: inline-block; ${pad}: ${gap}px"><span class="feitio-infotip-bubble" role="tooltip"${above ? ' data-side="above"' : ''} style="position: relative; display: block; opacity: 1; inline-size: 18rem; box-sizing: border-box">${words}</span></div>`;
}

function infoTipSets(kit: Kit) {
  return [infoTipSet(kit.theme), infoTipBubbleSet(kit.theme)];
}

function infoTipReference(setKey: string, props: readonly string[]): string | undefined {
  if (setKey === 'infotip') return triggerMarkup(props);
  return setKey === 'infotip-bubble' ? bubbleMarkup(props) : undefined;
}

export const infoTipComponent: ComponentDefinition = {
  name: 'InfoTip',
  sets: infoTipSets,
  reference: infoTipReference,
};
