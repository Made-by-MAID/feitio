import svgpath from 'svgpath';
import type { Box } from '../../design/data/node.ts';

function cubicExtremes(p0: number, p1: number, p2: number, p3: number): number[] {
  // Roots of the derivative of a cubic Bézier, a t² + b t + c = 0.
  const a = -p0 + 3 * p1 - 3 * p2 + p3;
  const b = 2 * (p0 - 2 * p1 + p2);
  const c = p1 - p0;
  const roots =
    Math.abs(a) < 1e-12
      ? Math.abs(b) < 1e-12
        ? []
        : [-c / b]
      : (() => {
          const disc = b * b - 4 * a * c;
          if (disc < 0) return [];
          const sq = Math.sqrt(disc);
          return [(-b + sq) / (2 * a), (-b - sq) / (2 * a)];
        })();
  return roots
    .filter((t) => t > 0 && t < 1)
    .map(
      (t) =>
        (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3,
    );
}

/** The exact box of an SVG path (lines and Bézier curves), what Penpot takes as the path's selrect. */
export function pathBounds(d: string): Box {
  const xs: number[] = [];
  const ys: number[] = [];
  let x = 0;
  let y = 0;
  svgpath(d)
    .abs()
    .unshort()
    .unarc()
    .iterate((segment) => {
      const [command, ...n] = segment as [string, ...number[]];
      if (command === 'M' || command === 'L') {
        [x = 0, y = 0] = n;
        xs.push(x);
        ys.push(y);
      } else if (command === 'H') {
        x = n[0] ?? 0;
        xs.push(x);
      } else if (command === 'V') {
        y = n[0] ?? 0;
        ys.push(y);
      } else if (command === 'C') {
        const [x1 = 0, y1 = 0, x2 = 0, y2 = 0, x3 = 0, y3 = 0] = n;
        xs.push(x3, ...cubicExtremes(x, x1, x2, x3));
        ys.push(y3, ...cubicExtremes(y, y1, y2, y3));
        [x, y] = [x3, y3];
      } else if (command === 'Q') {
        const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = n;
        xs.push(x2, ...cubicExtremes(x, x + (2 / 3) * (x1 - x), x2 + (2 / 3) * (x1 - x2), x2));
        ys.push(y2, ...cubicExtremes(y, y + (2 / 3) * (y1 - y), y2 + (2 / 3) * (y1 - y2), y2));
        [x, y] = [x2, y2];
      }
    });
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  return { x: minX, y: minY, w: Math.max(...xs) - minX, h: Math.max(...ys) - minY };
}
