import { expect, test } from 'bun:test';
import { graphModel, hubsOf, neighbourhood, neighbours, radiusFor } from './graph-model.ts';

const NODES = [
  { id: 'a', label: 'a.md', group: 'tasks' },
  { id: 'b', label: 'b.md', group: 'career' },
  { id: 'c', label: 'c.md', group: 'tasks', href: '/c' },
  { id: 'd', label: 'd.md' },
  { id: 'e', label: 'e.md', group: 'people' },
];
const EDGES = [
  { from: 'a', to: 'b' },
  { from: 'a', to: 'c' },
  { from: 'c', to: 'd' },
  { from: 'd', to: 'e', kind: 'suggestion' as const },
  { from: 'a', to: 'gone' },
  { from: 'b', to: 'b' },
];

test('a dot grows with its links, up to a size', () => {
  expect(radiusFor(0)).toBe(3);
  expect(radiusFor(4)).toBe(6);
  expect(radiusFor(400)).toBe(14);
});

test('neighbours both ways, and the local view by depth', () => {
  const near = neighbours([...EDGES, { from: 'x', to: 'x' }]);
  expect([...(near.get('a') ?? [])]).toEqual(['b', 'c', 'gone']);
  expect(near.has('x')).toBe(false);
  expect([...neighbourhood(near, 'b', 1)]).toEqual(['b', 'a']);
  expect([...neighbourhood(near, 'b', 2)].sort()).toEqual(['a', 'b', 'c', 'gone']);
  expect([...neighbourhood(near, 'lonely', 3)]).toEqual(['lonely']);
});

test('a small view names every node; a big one only its most linked', () => {
  expect(hubsOf([{ id: 'a', degree: 0 }]).size).toBe(1);
  const many = Array.from({ length: 600 }, (_, i) => ({ id: `n${i}`, degree: i % 50 }));
  const hubs = hubsOf(many);
  expect(hubs.size).toBe(10);
  expect([...hubs].every((id) => Number(id.slice(1)) % 50 === 49)).toBe(true);
  const few = Array.from({ length: 30 }, (_, i) => ({ id: `n${i}`, degree: i < 2 ? 1 : 0 }));
  expect(hubsOf(few).size).toBe(2);
});

test('the model: placed, coloured by group, sized by links, odd links left out', () => {
  const model = graphModel(NODES, EDGES, {
    groups: [{ id: 'career', label: 'Career' }, { id: 'empty' }],
  });
  expect(model.edges.map((e) => `${e.from}-${e.to}:${e.kind}`)).toEqual([
    'a-b:link',
    'a-c:link',
    'c-d:link',
    'd-e:suggestion',
  ]);
  const byId = new Map(model.nodes.map((n) => [n.id, n]));
  expect(byId.get('a')).toMatchObject({ group: 'tasks', groupLabel: 'tasks', color: 3, degree: 2 });
  expect(byId.get('b')).toMatchObject({ groupLabel: 'Career', color: 1, degree: 1 });
  expect(byId.get('d')).toMatchObject({ group: '', groupLabel: '', color: 0, degree: 1 });
  expect(byId.get('e')?.degree).toBe(0);
  expect(byId.get('c')?.href).toBe('/c');
  expect(byId.get('a')?.href).toBeUndefined();
  expect(model.groups).toEqual([
    { id: 'career', label: 'Career', color: 1, count: 1 },
    { id: 'tasks', label: 'tasks', color: 3, count: 2 },
    { id: 'people', label: 'people', color: 4, count: 1 },
  ]);
  expect(model.nodes.every((n) => n.shown && n.hub)).toBe(true);
});

test('given places are kept; the local view hides the rest, suggestions included', () => {
  const model = graphModel(
    NODES.map((n, i) => ({ ...n, x: i * 10, ...(i ? { y: 5 } : {}) })),
    EDGES,
    { layout: 'given', focus: 'd', depth: 1 },
  );
  expect(model.nodes.map((n) => [n.x, n.y])).toEqual([
    [0, 0],
    [10, 5],
    [20, 5],
    [30, 5],
    [40, 5],
  ]);
  expect(model.nodes.filter((n) => n.shown).map((n) => n.id)).toEqual(['c', 'd', 'e']);
  expect(model.edges.filter((e) => e.shown).map((e) => e.to)).toEqual(['d', 'e']);
  expect(model.groups.map((g) => [g.id, g.count])).toEqual([
    ['tasks', 1],
    ['people', 1],
  ]);
  const unknown = graphModel(NODES, EDGES, { focus: 'nobody', depth: 9, seed: 2 });
  expect(unknown.nodes.every((n) => n.shown)).toBe(true);
  const deep = graphModel(NODES, EDGES, { focus: 'b', depth: 9 });
  expect(deep.nodes.filter((n) => n.shown).map((n) => n.id)).toEqual(['a', 'b', 'c', 'd']);
  // A local view by links has places of its own; one by given places keeps them.
  expect(deep.nodes.filter((n) => n.lx !== undefined).map((n) => n.id)).toEqual([
    'a',
    'b',
    'c',
    'd',
  ]);
  expect(model.nodes.some((n) => n.lx !== undefined)).toBe(false);
});
