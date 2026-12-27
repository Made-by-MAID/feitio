import { expect, test } from 'bun:test';
import { forceLayout, layoutRounds } from './force-layout.ts';

function distance(a = { x: 0, y: 0 }, b = { x: 0, y: 0 }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

test('fewer rounds for a bigger graph, within bounds', () => {
  expect(layoutRounds(10)).toBe(299);
  expect(layoutRounds(1000)).toBe(175);
  expect(layoutRounds(5000)).toBe(60);
});

test('the same graph and seed give the same places; another seed, others', () => {
  const ids = ['a', 'b', 'c', 'd'];
  const edges = [
    { from: 'a', to: 'b' },
    { from: 'b', to: 'c' },
  ];
  expect([...forceLayout(ids, edges, 3)]).toEqual([...forceLayout(ids, edges, 3)]);
  expect([...forceLayout(ids, edges, 4)]).not.toEqual([...forceLayout(ids, edges, 3)]);
});

test('linked nodes end closer than unlinked ones, and none on top of another', () => {
  const ids = ['a1', 'a2', 'a3', 'b1', 'b2', 'b3'];
  const edges = [
    { from: 'a1', to: 'a2' },
    { from: 'a2', to: 'a3' },
    { from: 'a3', to: 'a1' },
    { from: 'b1', to: 'b2' },
    { from: 'b2', to: 'b3' },
    { from: 'b3', to: 'b1' },
    { from: 'a1', to: 'nobody' },
    { from: 'b1', to: 'b1' },
  ];
  const at = forceLayout(ids, edges, 1);
  const inside = distance(at.get('a1'), at.get('a2'));
  const across = Math.min(...['b1', 'b2', 'b3'].map((b) => distance(at.get('a1'), at.get(b))));
  expect(inside).toBeLessThan(across);
  for (const a of ids)
    for (const b of ids) if (a !== b) expect(distance(at.get(a), at.get(b))).toBeGreaterThan(5);
});

test('an empty graph, and no rounds, are no trouble', () => {
  expect(forceLayout([], [], 1).size).toBe(0);
  expect(forceLayout(['a', 'b'], [], 1, 0).size).toBe(2);
});

test('two thousand nodes lay out quickly', () => {
  const ids = Array.from({ length: 2000 }, (_, i) => `n${i}`);
  const edges = ids.slice(1).map((id, i) => ({ from: id, to: `n${Math.floor(i / 4)}` }));
  const started = performance.now();
  const at = forceLayout(ids, edges, 1);
  expect(at.size).toBe(2000);
  expect(performance.now() - started).toBeLessThan(3000);
});
