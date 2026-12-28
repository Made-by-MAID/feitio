import type { FrameNode } from '../../modules/design/data/node.ts';
import { px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';

/**
 * The focus ring as `:focus-visible` draws it: the page's colour fills the offset (a second line under
 * the board's own), then the accent as a hard spread beyond it. `lined` when the board has Feitio's
 * line, which the ring starts outside of; `offset` in px (Feitio's focus.offset, or 0 when the CSS sets it).
 */
export function focusRing(
  theme: Theme,
  lined: boolean,
  offset = theme.num('focus.offset').value,
): Pick<FrameNode, 'halo' | 'shadows' | 'stroke'> {
  const border = lined ? theme.num('border.width').value : 0;
  const focus = theme.num('focus.width').value;
  // Right on the edge of a board with no line: the ring is a line of its own. (Penpot does not clip a
  // shadow under its board, so a spread under an unfilled board would fill it with the accent.)
  if (border + offset === 0)
    return {
      stroke: {
        paint: theme.color('accent'),
        width: theme.num('focus.width'),
        style: 'solid',
        align: 'outer',
      },
    };
  return {
    halo: {
      paint: theme.color('surface'),
      width: px(border + offset),
      style: 'solid',
      align: 'outer',
    },
    shadows: [
      {
        value: {
          x: 0,
          y: 0,
          blur: 0,
          spread: border + offset + focus,
          color: theme.color('accent').value,
        },
      },
    ],
  };
}
