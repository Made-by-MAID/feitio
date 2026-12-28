import type { FrameNode, TextStyle } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './focus-ring.ts';
import { radio } from './radio-control.ts';

export const radioCardStates = ['default', 'hover', 'chosen', 'focus', 'disabled'] as const;

/** The card's name: heavy (drawn bold, the heaviest the UI face ships) at the body size, on the page's reading line. */
function nameStyle(theme: Theme, ink: string): TextStyle {
  return {
    ...theme.text('ui-body-bold', ink),
    lineHeight: theme.text('body', ink).lineHeight,
    typography: undefined,
  };
}

function lineColour(state: string): string {
  if (state === 'hover') return 'text-soft';
  if (state === 'chosen' || state === 'focus') return 'text';
  return 'line';
}

function head(theme: Theme, state: string): FrameNode {
  const disabled = state === 'disabled';
  const ink = disabled ? 'text-soft' : 'text';
  const chosen = state === 'chosen' || state === 'focus';
  const control = {
    ...radio(theme, chosen, disabled ? 'disabled' : 'default', 21.6),
    margin: [theme.num('space.1').value, 0, 0, 0] as const,
  };
  const words = frame(
    'words',
    'words',
    [
      text('name', 'Weekly digest', nameStyle(theme, ink)),
      text('description', 'One email on Monday morning', theme.text('ui-small', 'text-soft')),
    ],
    { h: 'fill', layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
  );
  const meta = text('meta', '1 a week', theme.text('ui-small', 'text-soft'), {
    margin: [theme.num('space.1').value, 0, 0, 0],
  });
  return frame('head', 'head', [control, words, meta], {
    h: 'fill',
    layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)]),
  });
}

function focusedLift(theme: Theme): Partial<FrameNode> {
  const ring = focusRing(theme);
  return { ...ring, shadows: [theme.shadow('lift'), ...(ring.shadows ?? [])] };
}

function card(theme: Theme, state: string): FrameNode {
  const disabled = state === 'disabled';
  const inset = theme.num('space.3');
  const body = text(
    'text',
    'Everything that changed last week, in one place, with the links to each change.',
    theme.text('body', disabled ? 'text-soft' : 'text'),
    { h: 'fill' },
  );
  return frame('card', 'Radio card', [head(theme, state), body], {
    h: 'fix',
    // 400 in the CSS here, the line included; the line sits outside the board.
    width: 398,
    layout: flex('column', theme.num('space.3'), [inset, inset, inset, inset]),
    ...(disabled ? {} : { fill: theme.color('surface-top') }),
    stroke: line(theme, theme.color(lineColour(state)), disabled ? 'dashed' : 'solid'),
    radius: corners(theme),
    ...(state === 'chosen' ? { shadows: [theme.shadow('lift')] } : {}),
    // Focused, it is the chosen card (the arrows pick as they move): lifted, with the ring around it.
    ...(state === 'focus' ? focusedLift(theme) : {}),
  });
}

/** A Radios option as a card, to read before picking: at rest, hovered, chosen (lifted), focused, disabled. */
export function radioCardSet(theme: Theme): ComponentSet {
  const variants = radioCardStates.map((state) => ({ props: [state], design: card(theme, state) }));
  return { key: 'radio-card', name: 'Radio card', properties: ['State'], variants, width: 900 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const stateStyles: Record<string, string> = {
  hover: 'border-color: var(--feitio-color-text-soft)',
  // Focused, the card it picked keeps the ring the keyboard put on its radio.
  focus: focusStyle,
};

export function radioCardMarkup([state = 'default']: readonly string[]): string {
  const checked = state === 'chosen' || state === 'focus' ? ' checked' : '';
  const disabled = state === 'disabled' ? ' disabled' : '';
  const style = `width: 400px${stateStyles[state] ? `; ${stateStyles[state]}` : ''}`;
  return `<div class="feitio-choices" data-appearance="card"><div class="feitio-choice-card" data-ref style="${style}"><label class="head"><input type="radio" name="digest-${state}"${checked}${disabled}><span><span class="name">Weekly digest</span><span class="description">One email on Monday morning</span></span><span class="meta">1 a week</span></label><div class="body"><div class="text"><p>Everything that changed last week, in one place, with the links to each change.</p></div></div></div></div>`;
}
