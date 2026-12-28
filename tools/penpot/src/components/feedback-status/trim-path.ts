type Point = readonly [number, number];
type Cubic = readonly [Point, Point, Point, Point];

function lerp(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function at(curve: Cubic, t: number): Point {
  const [p0, p1, p2, p3] = curve;
  const a = lerp(p0, p1, t);
  const b = lerp(p1, p2, t);
  const c = lerp(p2, p3, t);
  return lerp(lerp(a, b, t), lerp(b, c, t), t);
}

/** The length of a cubic from its start to t, along 64 chords per unit of t. */
function lengthTo(curve: Cubic, t: number): number {
  const steps = Math.max(1, Math.ceil(64 * t));
  let length = 0;
  let last = curve[0];
  for (let i = 1; i <= steps; i++) {
    const next = at(curve, (t * i) / steps);
    length += Math.hypot(next[0] - last[0], next[1] - last[1]);
    last = next;
  }
  return length;
}

/** The first part of a cubic, up to t (de Casteljau). */
function firstPart(curve: Cubic, t: number): Cubic {
  const [p0, p1, p2, p3] = curve;
  const a = lerp(p0, p1, t);
  const b = lerp(p1, p2, t);
  const c = lerp(p2, p3, t);
  const d = lerp(a, b, t);
  const e = lerp(b, c, t);
  return [p0, a, d, lerp(d, e, t)];
}

function cubics(d: string): Cubic[] {
  const numbers = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number);
  const start: Point = [numbers[0] as number, numbers[1] as number];
  const curves: Cubic[] = [];
  let from = start;
  for (let i = 2; i + 5 < numbers.length; i += 6) {
    const [x1, y1, x2, y2, x, y] = numbers.slice(i, i + 6) as [
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    curves.push([from, [x1, y1], [x2, y2], [x, y]]);
    from = [x, y];
  }
  return curves;
}

/**
 * The first `share` of a path of cubics (an absolute "M x y C … C …", as Feitio's drawings are), by length:
 * what `stroke-dasharray` shows of a path with pathLength="1" when its first dash is `share` long.
 */
export function trimPath(d: string, share: number): string {
  const curves = cubics(d);
  const lengths = curves.map((c) => lengthTo(c, 1));
  let left = share * lengths.reduce((a, b) => a + b, 0);
  const kept: Cubic[] = [];
  for (const [i, curve] of curves.entries()) {
    const length = lengths[i] as number;
    if (left >= length) {
      kept.push(curve);
      left -= length;
      continue;
    }
    // Find t whose length is what is left, by halving.
    let low = 0;
    let high = 1;
    for (let k = 0; k < 30; k++) {
      const mid = (low + high) / 2;
      if (lengthTo(curve, mid) < left) low = mid;
      else high = mid;
    }
    kept.push(firstPart(curve, (low + high) / 2));
    break;
  }
  const [first] = kept;
  const round = (n: number) => Math.round(n * 1000) / 1000;
  const start = first ? `M${round(first[0][0])} ${round(first[0][1])}` : '';
  return (
    start +
    kept
      .map((c) => `C${[c[1], c[2], c[3]].map((p) => `${round(p[0])} ${round(p[1])}`).join(' ')}`)
      .join('')
  );
}
