import svgpath from 'svgpath';
import type { Paint, PathNode } from '../../modules/design/data/node.ts';
import { pathBounds } from '../../modules/penpot/calculations/path-bounds.ts';

/** How a line of a drawing is placed: scaled from its viewBox, turned about a point first, moved after. */
export type PathPlacement = {
  readonly scale?: number;
  readonly rotate?: { readonly degrees: number; readonly x: number; readonly y: number };
  readonly x?: number;
  readonly y?: number;
};

/**
 * One line of an SVG drawing (an illustration, a ring, a stroke of StatusOverlay) as a path in its board:
 * Feitio's round ends, the width scaled with the drawing, at its place in the board's coordinates.
 */
export function drawnPath(
  key: string,
  d: string,
  paint: Paint,
  width: number,
  placement: PathPlacement = {},
): PathNode {
  const { scale = 1, rotate, x = 0, y = 0 } = placement;
  const turned = rotate ? svgpath(d).abs().rotate(rotate.degrees, rotate.x, rotate.y) : svgpath(d);
  const placed = turned.abs().scale(scale).translate(x, y).toString();
  const box = pathBounds(placed);
  return {
    kind: 'path',
    key,
    name: key,
    d: svgpath(placed).translate(-box.x, -box.y).round(3).toString(),
    h: 'fix',
    v: 'fix',
    width: Math.max(box.w, 0.01),
    height: Math.max(box.h, 0.01),
    at: { x: box.x, y: box.y },
    stroke: {
      paint,
      width: { value: width * scale },
      style: 'solid',
      align: 'center',
      cap: 'round',
    },
  };
}
