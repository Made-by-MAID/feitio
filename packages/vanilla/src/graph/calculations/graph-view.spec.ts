import { expect, test } from 'bun:test';
import {
  fitView,
  groupAreas,
  labelsThatFit,
  nodeAt,
  nodeToward,
  overlaps,
  screenRadius,
  toScreen,
  viewShowing,
  ZOOM_MAX,
  zoomAt,
} from './graph-view.ts';

test('a dot’s radius follows the zoom, softly and within bounds', () => {
  expect(screenRadius(4, 1)).toBe(4);
  expect(screenRadius(4, 0.01)).toBe(2);
  expect(screenRadius(4, 100)).toBe(8);
});

test('fit shows every dot inside the margin, centred', () => {
  const view = fitView(
    [
      { x: -100, y: 0, r: 0 },
      { x: 100, y: 50, r: 0 },
    ],
    448,
    248,
  );
  expect(view.k).toBe(2);
  expect(toScreen(view, { x: -100, y: 0 })).toEqual({ x: 24, y: 74 });
  expect(fitView([], 100, 50)).toEqual({ x: 50, y: 25, k: 1 });
  expect(fitView([{ x: 0, y: 0, r: 3 }], 0, 50).k).toBe(1);
  expect(fitView([{ x: 0, y: 0, r: 0 }], 100, 100).k).toBe(2);
});

test('zooming keeps the point under the pointer still, within bounds', () => {
  const view = zoomAt({ x: 0, y: 0, k: 1 }, 2, 100, 50);
  expect(view).toEqual({ x: -100, y: -50, k: 2 });
  expect(zoomAt({ x: 0, y: 0, k: 7 }, 4, 0, 0).k).toBe(ZOOM_MAX);
});

test('the node under the pointer is the nearest whose dot holds it', () => {
  const nodes = [
    { id: 'a', x: 0, y: 0, r: 5 },
    { id: 'b', x: 8, y: 0, r: 5 },
  ];
  const view = { x: 0, y: 0, k: 1 };
  expect(nodeAt(nodes, view, 6, 0)?.id).toBe('b');
  expect(nodeAt(nodes, view, 1, 0)?.id).toBe('a');
  expect(nodeAt(nodes, view, 40, 40)).toBeUndefined();
});

test('the view moves only when the point is off the screen', () => {
  const view = { x: 0, y: 0, k: 1 };
  expect(viewShowing(view, { x: 50, y: 50 }, 100, 100)).toBe(view);
  expect(viewShowing(view, { x: 500, y: 50 }, 100, 100)).toEqual({ x: -450, y: 0, k: 1 });
});

test('the arrows go to the nearest neighbour that way, then to any node', () => {
  const from = { id: 'o', x: 0, y: 0 };
  const nodes = [
    from,
    { id: 'right-far', x: 100, y: 0 },
    { id: 'right-near', x: 30, y: 25 },
    { id: 'up', x: 0, y: -40 },
    { id: 'down', x: 0, y: 40 },
    { id: 'twin', x: 0, y: 0 },
  ];
  const near = new Set(['right-far', 'up']);
  expect(nodeToward(from, 'ArrowRight', nodes, near)?.id).toBe('right-far');
  expect(nodeToward(from, 'ArrowRight', nodes, new Set())?.id).toBe('right-near');
  expect(nodeToward(from, 'ArrowUp', nodes, near)?.id).toBe('up');
  expect(nodeToward(from, 'ArrowDown', nodes, near)?.id).toBe('down');
  expect(nodeToward(from, 'ArrowLeft', nodes, near)).toBeUndefined();
  expect(nodeToward(from, 'Enter', nodes, near)).toBeUndefined();
});

test('labels never cover each other: the first ones win', () => {
  const a = { name: 'a', box: { x: 0, y: 0, w: 10, h: 10 } };
  const b = { name: 'b', box: { x: 5, y: 5, w: 10, h: 10 } };
  const c = { name: 'c', box: { x: 20, y: 0, w: 10, h: 10 } };
  expect(overlaps(a.box, c.box)).toBe(false);
  expect(labelsThatFit([a, b, c]).map((l) => l.name)).toEqual(['a', 'c']);
});

test('each group has a soft area around its nodes', () => {
  const areas = groupAreas(
    [
      { x: 0, y: 0, r: 0, group: 'a' },
      { x: 20, y: 10, r: 0, group: 'a' },
      { x: 100, y: 100, r: 2, group: 'b' },
      { x: 0, y: 0, r: 0, group: '' },
    ],
    10,
  );
  expect(areas.map((a) => a.group)).toEqual(['a', 'b']);
  expect(areas[0]).toMatchObject({ cx: 10, cy: 5 });
  expect(areas[0]?.rx).toBeCloseTo(10 * Math.SQRT2 + 10);
  expect(areas[1]?.ry).toBeCloseTo(2 * Math.SQRT2 + 10);
});
