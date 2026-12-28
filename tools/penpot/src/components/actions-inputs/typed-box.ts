import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './focus-ring.ts';

/** The states a typed-in box shows: at rest (empty or filled), hovered, focused, wrong, disabled. */
export const boxStates = ['empty', 'filled', 'hover', 'focus', 'error', 'disabled'] as const;

/** Width of a `ch` (the "0") in Feitio's UI face, per px of font size: CSS widths in characters use it. */
export const chPerPx = 0.525;

function lineColour(state: string): string {
  if (state === 'error') return 'error';
  if (state === 'hover') return 'accent-strong';
  return 'text';
}

/** The ink a box's words are written in: soft for the placeholder and when disabled. */
export function boxInk(state: string): string {
  return state === 'empty' || state === 'disabled' ? 'text-soft' : 'text';
}

/**
 * The box of an Input, Textarea, Select and NumberInput: on top paper with the ink line (the accent on
 * hover, the error colour when wrong), raised and dashed when disabled, the ring when focused.
 */
export function inputBox(
  theme: Theme,
  state: string,
  children: DesignNode[],
  attrs: Partial<FrameNode> = {},
): FrameNode {
  const border = theme.num('border.width').value;
  const inset = theme.num('space.3');
  const disabled = state === 'disabled';
  return frame('input', 'input', children, {
    layout: flex('row', px(0), [px(0), inset, px(0), inset], { align: 'center' }),
    minH: theme.num('control.min-size').value - 2 * border,
    fill: theme.color(disabled ? 'surface-raised' : 'surface-top'),
    stroke: line(theme, theme.color(lineColour(state)), disabled ? 'dashed' : 'solid'),
    radius: corners(theme),
    ...(state === 'focus' ? focusRing(theme) : {}),
    ...attrs,
  });
}

/** The attributes Feitio's HTML carries for a box's state; the pointer and focus ones are in `boxStateStyle`. */
export function boxStateAttrs(state: string): string {
  if (state === 'error') return ' aria-invalid="true"';
  if (state === 'disabled') return ' disabled';
  return '';
}

/** The CSS a pointer over the box or the keyboard's focus turns on, which a still page cannot keep. */
export function boxStateStyle(state: string): string {
  if (state === 'hover') return 'border-color: var(--feitio-color-accent-strong)';
  if (state === 'focus') return focusStyle;
  return '';
}

/** A style attribute from its declarations, or nothing when there are none. */
export function styleAttr(...declarations: string[]): string {
  const css = declarations.filter(Boolean).join('; ');
  return css ? ` style="${css}"` : '';
}
