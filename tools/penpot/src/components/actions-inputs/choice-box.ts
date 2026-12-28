import type { FrameNode, PathNode, TextStyle } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import { focusRing } from './input-box.ts';

/** How a checkbox stands: off, on (the tick) or mixed (the dash: some of its group are on). */
export type Mark = 'off' | 'on' | 'mixed';

const white = { value: { hex: '#ffffff', opacity: 1 } };

function whiteLine(
  key: string,
  d: string,
  width: number,
  height: number,
  at: { x: number; y: number },
): PathNode {
  return {
    kind: 'path',
    key,
    name: key,
    d,
    h: 'fix',
    v: 'fix',
    width,
    height,
    at,
    stroke: { paint: white, width: px(2.3), style: 'solid', align: 'center' },
  };
}

/**
 * Chrome's own checkbox, which Feitio keeps (accent-color: the ink), at 1.15rem: white with a grey line,
 * or inked with a white tick (on) or a white dash (mixed); greyed when disabled; with the focus ring
 * (outline-offset 3) when focused.
 */
export function choiceBox(
  theme: Theme,
  mark: Mark,
  state: { disabled?: boolean; focus?: boolean } = {},
): FrameNode {
  const size = 18.4;
  const inked = mark !== 'off';
  const marks =
    mark === 'on'
      ? [whiteLine('tick', 'M0 4.6L3.7 8.3L10.6 0', 10.6, 8.3, { x: 3.9, y: 5 })]
      : mark === 'mixed'
        ? [whiteLine('dash', 'M0 0L9.2 0', 9.2, 0.01, { x: 4.6, y: 9.2 })]
        : [];
  return frame('box', 'box', marks, {
    h: 'fix',
    v: 'fix',
    width: size,
    height: size,
    fill: inked ? theme.color('text') : white,
    ...(inked
      ? {}
      : {
          stroke: {
            paint: { value: { hex: '#767676', opacity: 1 } },
            width: px(1),
            style: 'solid' as const,
            align: 'inner' as const,
          },
        }),
    radius: [px(3), px(3), px(3), px(3)],
    ...(state.disabled ? { opacity: 0.4 } : {}),
    ...(state.focus ? focusRing(theme, theme.num('focus.offset').value, 0) : {}),
  });
}

/** `.feitio-choice`: the box and its words, 8px apart, at least 32px tall. */
export function choice(
  theme: Theme,
  words: string,
  mark: Mark,
  state: { disabled?: boolean; focus?: boolean; style?: TextStyle } = {},
  key = 'choice',
): FrameNode {
  const style = state.style ?? theme.text('ui-body', state.disabled ? 'text-soft' : 'text');
  return frame(key, words, [choiceBox(theme, mark, state), text('words', words, style)], {
    layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    minH: 32,
  });
}
