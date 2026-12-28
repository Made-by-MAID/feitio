import type { FrameNode } from '../../modules/design/data/node.ts';
import { px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';

/**
 * The focus ring as the CSS `:focus-visible` draws it (outline in the accent, past an offset): a line of
 * the page's colour fills the offset, the accent is a hard spread beyond it. With `lined`, the board has
 * its own line outside it, which the ring clears.
 */
export function focusRing(theme: Theme, lined = true): Pick<FrameNode, 'halo' | 'shadows'> {
  const border = lined ? theme.num('border.width').value : 0;
  const offset = theme.num('focus.offset').value;
  const focus = theme.num('focus.width').value;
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
