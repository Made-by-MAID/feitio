import { seededRandom } from './seeded-random.ts';

/** A point in the graph's own units. */
export interface Point {
  x: number;
  y: number;
}

/** A vector's length: the square root is exact everywhere, unlike Math.hypot. */
function length(x: number, y: number): number {
  return Math.sqrt(x * x + y * y);
}

/** The ideal length of a link, in the graph's units. */
const LINK = 30;

/** How many rounds the layout runs: fewer for big graphs, which settle by their numbers. */
export function layoutRounds(count: number): number {
  return Math.max(60, Math.min(300, Math.round(300 - count / 8)));
}

/**
 * Places nodes by their links (Fruchterman and Reingold): linked nodes pull together, every pair
 * close by pushes apart, a light pull keeps loose parts near the middle. Pushing is counted only
 * between neighbours on a grid, so two thousand nodes lay out in a moment. Seeded: the same graph
 * and seed always give the same places, rounded to a tenth.
 */
export function forceLayout(
  ids: string[],
  edges: { from: string; to: string }[],
  seed = 1,
  rounds = layoutRounds(ids.length),
): Map<string, Point> {
  const n = ids.length;
  const index = new Map(ids.map((id, i) => [id, i]));
  const random = seededRandom(seed);
  const spread = Math.sqrt(n) * LINK;
  const xs = new Float64Array(n);
  const ys = new Float64Array(n);
  for (let i = 0; i < n; i += 1) {
    // A point in the disc, by arithmetic alone: sin, cos and hypot round differently from one
    // JavaScript engine to another, and the server and the browser must agree.
    let x = 1;
    let y = 1;
    while (x * x + y * y > 1) {
      x = random() * 2 - 1;
      y = random() * 2 - 1;
    }
    xs[i] = x * spread;
    ys[i] = y * spread;
  }
  const pairs = edges
    .map((e) => [index.get(e.from), index.get(e.to)] as const)
    .filter(
      (p): p is readonly [number, number] =>
        p[0] !== undefined && p[1] !== undefined && p[0] !== p[1],
    );
  const cell = LINK * 3;
  const dx = new Float64Array(n);
  const dy = new Float64Array(n);
  for (let round = 0; round < rounds; round += 1) {
    const heat = (spread / 4 + LINK) * (1 - round / rounds) + 0.5;
    dx.fill(0);
    dy.fill(0);
    const grid = new Map<string, number[]>();
    for (let i = 0; i < n; i += 1) {
      const key = `${Math.floor((xs[i] as number) / cell)},${Math.floor((ys[i] as number) / cell)}`;
      const bucket = grid.get(key);
      if (bucket) bucket.push(i);
      else grid.set(key, [i]);
    }
    for (let i = 0; i < n; i += 1) {
      const cx = Math.floor((xs[i] as number) / cell);
      const cy = Math.floor((ys[i] as number) / cell);
      for (let gx = cx - 1; gx <= cx + 1; gx += 1)
        for (let gy = cy - 1; gy <= cy + 1; gy += 1)
          for (const j of grid.get(`${gx},${gy}`) ?? []) {
            if (j <= i) continue;
            // Two on the same spot part sideways.
            const same = xs[i] === xs[j] && ys[i] === ys[j];
            const ox = same ? 0.1 : (xs[i] as number) - (xs[j] as number);
            const oy = (ys[i] as number) - (ys[j] as number);
            const d = length(ox, oy);
            if (d > cell) continue;
            const push = (LINK * LINK) / d / d;
            dx[i] = (dx[i] as number) + ox * push;
            dy[i] = (dy[i] as number) + oy * push;
            dx[j] = (dx[j] as number) - ox * push;
            dy[j] = (dy[j] as number) - oy * push;
          }
    }
    for (const [a, b] of pairs) {
      const ox = (xs[a] as number) - (xs[b] as number);
      const oy = (ys[a] as number) - (ys[b] as number);
      const pull = length(ox, oy) / LINK;
      dx[a] = (dx[a] as number) - ox * pull;
      dy[a] = (dy[a] as number) - oy * pull;
      dx[b] = (dx[b] as number) + ox * pull;
      dy[b] = (dy[b] as number) + oy * pull;
    }
    for (let i = 0; i < n; i += 1) {
      const x = xs[i] as number;
      const y = ys[i] as number;
      const mx = (dx[i] as number) - x * 0.02;
      const my = (dy[i] as number) - y * 0.02;
      const move = length(mx, my);
      if (move === 0) continue;
      const step = Math.min(move, heat) / move;
      xs[i] = x + mx * step;
      ys[i] = y + my * step;
    }
  }
  return new Map(
    ids.map((id, i) => [
      id,
      { x: Math.round((xs[i] as number) * 10) / 10, y: Math.round((ys[i] as number) * 10) / 10 },
    ]),
  );
}
