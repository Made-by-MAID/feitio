import type { DesignNode, FrameNode, Stroke } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';

/**
 * The pieces the date, choice and editor inputs share, drawn as Feitio's CSS draws them: the box of a
 * `.feitio-input`, the focus ring, a Field's label and its error message.
 */

/** A `.feitio-input` look: ink line outside, top paper, the hand-cut corners, the control's least height. */
export function inputBox(
  theme: Theme,
  key: string,
  children: DesignNode[],
  state: { error?: boolean; disabled?: boolean; focus?: boolean; hover?: boolean } = {},
  attrs: Partial<FrameNode> = {},
): FrameNode {
  const inset = theme.num('space.3');
  const ink = state.error ? 'error' : state.hover ? 'accent-strong' : 'text';
  return frame(key, key, children, {
    layout: flex('row', px(0), [px(0), inset, px(0), inset], { align: 'center' }),
    minH: theme.num('control.min-size').value - 2 * theme.num('border.width').value,
    fill: theme.color(state.disabled ? 'surface-raised' : 'surface-top'),
    stroke: line(theme, theme.color(ink), state.disabled ? 'dashed' : 'solid'),
    radius: corners(theme),
    ...(state.focus ? focusRing(theme) : {}),
    ...attrs,
  });
}

/**
 * The focus ring of `:focus-visible` around a board with an ink line: the offset in the page's colour
 * (a second line under the first), then the accent as a hard spread beyond it. `offset` is the CSS
 * outline-offset (Feitio's token by default; 0 for the small buttons inside a field).
 */
export function focusRing(
  theme: Theme,
  offset = theme.num('focus.offset').value,
  border = theme.num('border.width').value,
): { halo?: Stroke; shadows: FrameNode['shadows'] } {
  const width = theme.num('focus.width').value;
  return {
    ...(offset > 0
      ? {
          halo: {
            paint: theme.color('surface'),
            width: px(border + offset),
            style: 'solid' as const,
            align: 'outer' as const,
          },
        }
      : {}),
    shadows: [
      {
        value: {
          x: 0,
          y: 0,
          blur: 0,
          spread: border + offset + width,
          color: theme.color('accent').value,
        },
      },
    ],
  };
}

/** A Field's label: small and bold, in ink. */
export function fieldLabel(theme: Theme, words: string): DesignNode {
  return text('label', words, theme.text('ui-small-bold', 'text'));
}

/** `.feitio-error-message`: the close icon (1.35em) and the words, small and bold, in the error colour. */
export function errorMessage(theme: Theme, close: Icon, words: string, key = 'error'): FrameNode {
  return frame(
    key,
    'error message',
    [
      iconDesign(close, 21.6, theme.color('error'), { instance: true }),
      text('message', words, theme.text('ui-small-bold', 'error')),
    ],
    {
      layout: flex('row', theme.num('space.1'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    },
  );
}

/** A Field: its pieces one under the other, `space.1` apart. */
export function fieldColumn(
  theme: Theme,
  key: string,
  children: DesignNode[],
  attrs: Partial<FrameNode> = {},
): FrameNode {
  return frame(key, key, children, {
    layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]),
    ...attrs,
  });
}

/** Alegreya Sans' "0" is 0.525em wide: the `ch` of Feitio's UI face, which the CSS uses for widths. */
export function ch(size: number): number {
  return 0.525 * size;
}

/**
 * The room a CSS border takes inside its box: Penpot's outer line takes none in a flex layout, so a child
 * with a line keeps it as a margin (plus any margin of its own), and its neighbours sit where the CSS puts them.
 */
export function lineRoom(
  theme: Theme,
  extra: readonly [number, number, number, number] = [0, 0, 0, 0],
): [number, number, number, number] {
  const b = theme.num('border.width').value;
  return [extra[0] + b, extra[1] + b, extra[2] + b, extra[3] + b];
}

/**
 * The focus ring with no offset (`outline-offset: 0`) on a board with no ground of its own: an outer line
 * of the accent as wide as the ring (a shadow would be cast by the icon or the words inside).
 */
export function ringLine(theme: Theme): Stroke {
  return {
    paint: theme.color('accent'),
    width: theme.num('focus.width'),
    style: 'solid',
    align: 'outer',
  };
}
