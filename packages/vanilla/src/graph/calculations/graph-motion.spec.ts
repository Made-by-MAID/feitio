import { expect, test } from 'bun:test';
import { SPRING_TUNING } from '../data/graph-motion.ts';
import { neighbours } from './graph-model.ts';
import {
  approach,
  atRest,
  type Body,
  dragCircle,
  easeOut,
  gathered,
  mix,
  pointsBetween,
  sameView,
  springStep,
  viewBetween,
} from './graph-motion.ts';
import { toScreen, zoomAt } from './graph-view.ts';

test('easing starts quickly and lands softly, within 0 and 1', () => {
  expect(easeOut(0)).toBe(0);
  expect(easeOut(1)).toBe(1);
  expect(easeOut(0.5)).toBe(0.875);
  expect(easeOut(-1)).toBe(0);
  expect(easeOut(2)).toBe(1);
  expect(mix(10, 20, 0.25)).toBe(12.5);
});

test('between two views of one zoom, the spot under the pointer stays still', () => {
  const a = { x: 10, y: -20, k: 1 };
  const b = zoomAt(a, 4, 200, 100);
  const world = { x: (200 - a.x) / a.k, y: (100 - a.y) / a.k };
  for (const t of [0.25, 0.5, 0.75]) {
    const at = toScreen(viewBetween(a, b, t), world);
    expect(at.x).toBeCloseTo(200, 9);
    expect(at.y).toBeCloseTo(100, 9);
  }
  // The zoom moves by equal ratios: half way through ×4 is ×2.
  expect(viewBetween(a, b, 0.5).k).toBeCloseTo(2, 9);
  expect(viewBetween(a, b, 0)).toBe(a);
  expect(viewBetween(a, b, 1)).toBe(b);
  // The same zoom only pans.
  expect(viewBetween({ x: 0, y: 0, k: 2 }, { x: 100, y: 50, k: 2 }, 0.5)).toEqual({
    x: 50,
    y: 25,
    k: 2,
  });
});

test('the view chases its target and lands on it exactly', () => {
  const target = { x: 100, y: 0, k: 2 };
  let view = { x: 0, y: 0, k: 1 };
  view = approach(view, target, 16, 35);
  expect(view.k).toBeGreaterThan(1);
  expect(view.k).toBeLessThan(2);
  let frames = 1;
  while (view !== target && frames < 100) {
    view = approach(view, target, 16, 35);
    frames += 1;
  }
  // About 200 ms at 60 frames a second.
  expect(view).toBe(target);
  expect(frames).toBeGreaterThan(8);
  expect(frames).toBeLessThan(16);
  expect(approach({ x: 0, y: 0, k: 1 }, target, -5, 45)).toEqual({ x: 0, y: 0, k: 1 });
  expect(sameView({ x: 0, y: 0, k: 1 }, { x: 0.4, y: -0.4, k: 1.0005 })).toBe(true);
  expect(sameView({ x: 0, y: 0, k: 1 }, { x: 0, y: 0, k: 1.01 })).toBe(false);
});

test('points move in a straight line between two lists', () => {
  const from = [{ x: 0, y: 0 }];
  const to = [
    { x: 10, y: 20 },
    { x: 5, y: 5 },
  ];
  // A point with nowhere to come from is already in its place.
  expect(pointsBetween(from, to, 0.5)).toEqual([
    { x: 5, y: 10 },
    { x: 5, y: 5 },
  ]);
});

test('the first paint starts gathered toward the middle, the same on every run', () => {
  const places = [
    { x: -100, y: 0 },
    { x: 100, y: 0 },
    { x: 0, y: 100 },
    { x: 0, y: -100 },
  ];
  const start = gathered(places, 0.8, 7);
  expect(start).toEqual(gathered(places, 0.8, 7));
  for (const [i, p] of start.entries()) {
    const d = Math.hypot(p.x, p.y);
    expect(d).toBeGreaterThan(70);
    expect(d).toBeLessThan(90);
    // Turned a little, never much.
    const was = places[i] as { x: number; y: number };
    expect(Math.abs(Math.atan2(was.x * p.y - was.y * p.x, was.x * p.x + was.y * p.y))).toBeLessThan(
      0.07,
    );
  }
  expect(gathered([], 0.8)).toEqual([]);
});

function body(x: number, y: number, fixed = false): Body {
  return { x, y, vx: 0, vy: 0, fixed };
}

test('a stretched link pulls its free end toward its length; held bodies stay', () => {
  let bodies = [body(0, 0, true), body(100, 0)];
  const springs = [{ a: 0, b: 1, length: 30 }];
  for (let i = 0; i < 200; i += 1) bodies = springStep(bodies, springs, 1, SPRING_TUNING);
  expect(bodies[0]).toEqual(body(0, 0, true));
  expect((bodies[1] as Body).x).toBeGreaterThan(29);
  expect((bodies[1] as Body).x).toBeLessThan(40);
  expect(atRest(bodies)).toBe(true);
  // With no heat nothing new pushes: the speed only fades.
  const still = springStep([body(0, 0), body(100, 0)], springs, 0, SPRING_TUNING);
  expect(still.map((b) => b.x)).toEqual([0, 100]);
});

test('close nodes push apart, two on one spot part sideways, and no step is too long', () => {
  const pushed = springStep([body(0, 0), body(10, 0)], [], 1, SPRING_TUNING);
  expect((pushed[0] as Body).x).toBeLessThan(0);
  expect((pushed[1] as Body).x).toBeGreaterThan(10);
  expect(atRest(pushed)).toBe(false);
  const same = springStep([body(5, 5), body(5, 5)], [], 1, SPRING_TUNING);
  expect((same[0] as Body).x).not.toBe((same[1] as Body).x);
  for (const b of same)
    expect(Math.hypot(b.vx, b.vy)).toBeLessThanOrEqual(SPRING_TUNING.most + 1e-9);
  // Far apart, or both held, nothing happens; a link to nobody is left out.
  const far = springStep(
    [body(0, 0), body(500, 0), body(1, 0, true), body(2, 0, true)],
    [{ a: 0, b: 9, length: 1 }],
    1,
    SPRING_TUNING,
  );
  expect(far.map((b) => b.x)).toEqual([expect.any(Number), 500, 1, 2]);
  expect((far[0] as Body).x).toBeLessThan(0);
  // A link of zero length on one spot does not divide by zero.
  const zero = springStep(
    [body(0, 0, true), body(0, 0, true)],
    [{ a: 0, b: 1, length: 0 }],
    1,
    SPRING_TUNING,
  );
  expect(zero.map((b) => b.x)).toEqual([0, 0]);
});

test('a drag moves the neighbourhood up to its depth, held by the ring around it', () => {
  const near = neighbours([
    { from: 'a', to: 'b' },
    { from: 'b', to: 'c' },
    { from: 'c', to: 'd' },
    { from: 'a', to: 'e' },
  ]);
  expect(dragCircle(near, 'a', 2, 100)).toEqual({ moving: ['a', 'b', 'e', 'c'], holding: ['d'] });
  expect(dragCircle(near, 'a', 1, 100)).toEqual({ moving: ['a', 'b', 'e'], holding: ['c'] });
  // At most so many: the rest hold.
  expect(dragCircle(near, 'a', 2, 2)).toEqual({ moving: ['a', 'b'], holding: ['e'] });
  expect(dragCircle(near, 'lone', 2, 100)).toEqual({ moving: ['lone'], holding: [] });
});
