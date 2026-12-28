import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import { focusRing } from './focus-ring.ts';

/**
 * Chrome's own radio, which Feitio keeps (accent-color: the ink): a 1.15rem circle, white with a grey
 * ring, or with the ink ring and the ink dot inside a white gap when chosen.
 */
export function radio(theme: Theme, checked: boolean, state: string, size = 18.4): FrameNode {
  const white = { value: { hex: '#ffffff', opacity: 1 } };
  const ink = theme.color('text');
  const round = px(size / 2);
  // Chrome's dot is about 0.6 of the circle.
  const dot = (11 / 18.4) * size;
  return frame(
    'radio',
    'radio',
    checked
      ? [
          {
            kind: 'ellipse' as const,
            key: 'dot',
            name: 'dot',
            h: 'fix' as const,
            v: 'fix' as const,
            width: dot,
            height: dot,
            fill: ink,
          },
        ]
      : [],
    {
      h: 'fix',
      v: 'fix',
      width: size,
      height: size,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: 'center',
      }),
      fill: white,
      stroke: {
        paint: checked ? ink : { value: { hex: '#767676', opacity: 1 } },
        width: px(checked ? 1.1 : 1),
        style: 'solid',
        align: 'inner',
      },
      radius: [round, round, round, round],
      // Chrome greys a disabled radio out.
      ...(state === 'disabled' ? { opacity: 0.4 } : {}),
      ...(state === 'focus' ? focusRing(theme, false) : {}),
    },
  );
}
