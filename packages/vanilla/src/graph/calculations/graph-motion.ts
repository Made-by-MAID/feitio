import type { SpringTuning } from '../data/graph-motion.ts';
import type { Point } from './force-layout.ts';
import type { View } from './graph-view.ts';
import { seededRandom } from './seeded-random.ts';

/** Starts quickly and lands softly (cubic); t is clamped to 0..1. */
export function easeOut(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return 1 - (1 - c) ** 3;
}

/** The value a share t of the way from a to b. */
export function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * The view a share t of the way from a to b, as one smooth zoom and pan: the zoom moves by equal
 * ratios, around the one point of the screen that both views put at the same place of the world, so
 * a zoom around the pointer keeps the pointer's spot still all the way. Equal zooms only pan.
 */
export function viewBetween(a: View, b: View, t: number): View {
  if (t <= 0) return a;
  if (t >= 1) return b;
  if (Math.abs(b.k - a.k) < 1e-9 * a.k) return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), k: a.k };
  const sx = (b.k * a.x - a.k * b.x) / (b.k - a.k);
  const sy = (b.k * a.y - a.k * b.y) / (b.k - a.k);
  const k = a.k * (b.k / a.k) ** t;
  const ratio = k / a.k;
  return { x: sx - (sx - a.x) * ratio, y: sy - (sy - a.y) * ratio, k };
}

/** Whether two views look the same: under half a pixel apart, the zoom within a thousandth. */
export function sameView(a: View, b: View): boolean {
  return Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.k / b.k - 1) < 1e-3;
}

/**
 * The view after dt milliseconds of chasing the target, with the given lag (the time to cover about
 * two thirds of the way): many small wheel steps glide as one, a big step eases in. Close enough, it
 * lands on the target exactly.
 */
export function approach(view: View, target: View, dt: number, lag: number): View {
  const next = viewBetween(view, target, 1 - Math.exp(-Math.max(0, dt) / lag));
  return sameView(next, target) ? target : next;
}

/** The points a share t of the way from one list to the other (same length, same order). */
export function pointsBetween(from: readonly Point[], to: readonly Point[], t: number): Point[] {
  return to.map((p, i) => {
    const a = from[i] ?? p;
    return { x: mix(a.x, p.x, t), y: mix(a.y, p.y, t) };
  });
}

/**
 * Where the nodes start on the first paint: drawn in toward their middle, each by its own seeded
 * share around `amount` and turned a little, so they unfold into their places rather than zoom.
 */
export function gathered(points: readonly Point[], amount: number, seed = 1): Point[] {
  if (!points.length) return [];
  const cx = points.reduce((sum, p) => sum + p.x, 0) / points.length;
  const cy = points.reduce((sum, p) => sum + p.y, 0) / points.length;
  const random = seededRandom(seed);
  return points.map((p) => {
    const share = amount * (0.92 + random() * 0.16);
    const turn = (random() - 0.5) * 0.12;
    const ox = (p.x - cx) * share;
    const oy = (p.y - cy) * share;
    return {
      x: cx + ox * Math.cos(turn) - oy * Math.sin(turn),
      y: cy + ox * Math.sin(turn) + oy * Math.cos(turn),
    };
  });
}

/** A node in the drag's simulation: where it is, how fast it goes, and whether it is held still. */
export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Held: the dragged node (at the pointer) and the ones around that the drag does not move. */
  fixed: boolean;
}

/** A link between two bodies (by their places in the list) and the length it wants. */
export interface Spring {
  a: number;
  b: number;
  length: number;
}

/**
 * One step of the drag's simulation, at a heat from 0 (still) to 1: each link pulls its two ends
 * toward its length, close nodes push apart, and the speed fades (damping). Held bodies stay. Only
 * the bodies given take part, so a drag costs what its neighbourhood holds, not the whole graph.
 */
export function springStep(
  bodies: readonly Body[],
  springs: readonly Spring[],
  heat: number,
  tuning: SpringTuning,
): Body[] {
  const fx = new Float64Array(bodies.length);
  const fy = new Float64Array(bodies.length);
  for (const { a, b, length } of springs) {
    const p = bodies[a];
    const q = bodies[b];
    if (!p || !q) continue;
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const pull = (tuning.spring * (d - length)) / d;
    fx[a] = (fx[a] as number) + dx * pull;
    fy[a] = (fy[a] as number) + dy * pull;
    fx[b] = (fx[b] as number) - dx * pull;
    fy[b] = (fy[b] as number) - dy * pull;
  }
  for (let i = 0; i < bodies.length; i += 1)
    for (let j = i + 1; j < bodies.length; j += 1) {
      const p = bodies[i] as Body;
      const q = bodies[j] as Body;
      if (p.fixed && q.fixed) continue;
      // Two on the same spot part sideways.
      const dx = p.x - q.x || 0.1;
      const dy = p.y - q.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > tuning.reach * tuning.reach) continue;
      const push = tuning.repel / Math.max(d2, 1) / Math.sqrt(d2);
      fx[i] = (fx[i] as number) + dx * push;
      fy[i] = (fy[i] as number) + dy * push;
      fx[j] = (fx[j] as number) - dx * push;
      fy[j] = (fy[j] as number) - dy * push;
    }
  return bodies.map((body, i) => {
    if (body.fixed) return { ...body, vx: 0, vy: 0 };
    let vx = (body.vx + (fx[i] as number) * heat) * tuning.damping;
    let vy = (body.vy + (fy[i] as number) * heat) * tuning.damping;
    const speed = Math.sqrt(vx * vx + vy * vy);
    if (speed > tuning.most) {
      vx = (vx / speed) * tuning.most;
      vy = (vy / speed) * tuning.most;
    }
    return { x: body.x + vx, y: body.y + vy, vx, vy, fixed: false };
  });
}

/** Whether the simulation has come to rest: no free body moves more than a hundredth per step. */
export function atRest(bodies: readonly Body[]): boolean {
  return bodies.every((b) => b.fixed || Math.abs(b.vx) + Math.abs(b.vy) < 0.01);
}

/**
 * The nodes a drag moves: the dragged one's neighbours up to `depth` links away, nearest first, at
 * most `most` of them (the dragged one first). The ring just outside stays still and holds them.
 */
export function dragCircle(
  near: Map<string, Set<string>>,
  dragged: string,
  depth: number,
  most: number,
): { moving: string[]; holding: string[] } {
  const seen = new Set([dragged]);
  const moving = [dragged];
  let ring = ringAround(near, moving, seen);
  let step = 1;
  while (step <= depth && ring.length <= most - moving.length) {
    moving.push(...ring);
    ring = ringAround(near, ring, seen);
    step += 1;
  }
  const room = step > depth ? 0 : Math.max(0, most - moving.length);
  moving.push(...ring.slice(0, room));
  return { moving, holding: ring.slice(room) };
}

/** The nodes one link away from a ring that were not seen yet (they are seen from now on). */
function ringAround(near: Map<string, Set<string>>, ring: string[], seen: Set<string>): string[] {
  const next: string[] = [];
  for (const id of ring)
    for (const other of near.get(id) ?? [])
      if (!seen.has(other)) {
        seen.add(other);
        next.push(other);
      }
  return next;
}
