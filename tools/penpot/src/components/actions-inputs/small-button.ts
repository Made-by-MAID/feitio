import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import { focusRing, lineRoom } from './input-box.ts';

/** How a small Button inside another component stands. */
export type SmallButtonState = {
  primary?: boolean;
  disabled?: boolean;
  hover?: boolean;
  focus?: boolean;
};

/**
 * Feitio's small Button (`.feitio-button[data-size="small"]`) as other components hold it: the ink line
 * on top paper (the primary in orange), lifted when hovered, the ring when focused, dashed and soft when
 * disabled; its line kept as room around it.
 */
export function smallButton(
  theme: Theme,
  word: string,
  state: SmallButtonState = {},
  key = 'button',
): FrameNode {
  const block = theme.num('control.padding-block-small');
  const inline = theme.num('control.padding-inline-small');
  const ink = state.primary ? 'on-accent' : state.disabled ? 'text-soft' : 'text';
  return frame(key, 'Button', [text('label', word, theme.text('ui-small-bold', ink))], {
    layout: flex('row', theme.num('space.1'), [block, inline, block, inline], {
      align: 'center',
      justify: 'center',
    }),
    minH: theme.num('control.min-size-small').value - 2 * theme.num('border.width').value,
    fill: theme.color(state.primary ? 'accent' : 'surface-top'),
    stroke: line(
      theme,
      theme.color(state.primary ? 'accent' : 'text'),
      state.disabled ? 'dashed' : 'solid',
    ),
    radius: corners(theme),
    margin: lineRoom(theme),
    ...(state.hover ? { shadows: [theme.shadow('lift')] } : {}),
    ...(state.focus ? focusRing(theme) : {}),
  });
}
