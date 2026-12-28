import type { Box } from '../../design/data/node.ts';

/** The geometry attributes of an unrotated Penpot shape over a box of the page. */
export function geometry({ x, y, w, h }: Box): Record<string, unknown> {
  const identity = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  return {
    x,
    y,
    width: w,
    height: h,
    rotation: 0,
    selrect: { x, y, width: w, height: h, x1: x, y1: y, x2: x + w, y2: y + h },
    points: [
      { x, y },
      { x: x + w, y },
      { x: x + w, y: y + h },
      { x, y: y + h },
    ],
    transform: identity,
    transformInverse: identity,
  };
}
