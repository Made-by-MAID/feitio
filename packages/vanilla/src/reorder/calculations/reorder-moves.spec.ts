import { expect, test } from 'bun:test';
import { dropIndex, keyMove, moveItem } from './reorder-moves.ts';

test('the arrows move one place, Home and End to the ends, never past them', () => {
  expect(keyMove('ArrowUp', 2, 4, 'list')).toBe(1);
  expect(keyMove('ArrowDown', 2, 4, 'list')).toBe(3);
  expect(keyMove('ArrowUp', 0, 4, 'list')).toBe(0);
  expect(keyMove('ArrowDown', 3, 4, 'list')).toBe(3);
  expect(keyMove('Home', 2, 4, 'list')).toBe(0);
  expect(keyMove('End', 1, 4, 'list')).toBe(3);
  expect(keyMove('a', 1, 4, 'list')).toBeUndefined();
});

test('a list moves with up and down only; tiles with every arrow, right to left in RTL', () => {
  expect(keyMove('ArrowLeft', 2, 4, 'list')).toBeUndefined();
  expect(keyMove('ArrowLeft', 2, 4, 'tiles')).toBe(1);
  expect(keyMove('ArrowRight', 2, 4, 'tiles')).toBe(3);
  expect(keyMove('ArrowLeft', 2, 4, 'tiles', true)).toBe(3);
  expect(keyMove('ArrowRight', 2, 4, 'tiles', true)).toBe(1);
  expect(keyMove('ArrowUp', 2, 4, 'tiles')).toBe(1);
});

test('moving an item takes it out and puts it at its new place', () => {
  expect(moveItem(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
  expect(moveItem(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c']);
  expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
});

test('in a list, the dragged row lands after every row whose middle it passed', () => {
  const others = [
    { x: 50, y: 20 },
    { x: 50, y: 70 },
    { x: 50, y: 120 },
  ];
  expect(dropIndex(others, { x: 50, y: 5 }, 'list')).toBe(0);
  expect(dropIndex(others, { x: 50, y: 60 }, 'list')).toBe(1);
  expect(dropIndex(others, { x: 50, y: 300 }, 'list')).toBe(3);
});

test('among tiles, it lands beside the nearest one, on the side it is on', () => {
  const others = [
    { x: 50, y: 30 },
    { x: 150, y: 30 },
    { x: 50, y: 130 },
  ];
  expect(dropIndex(others, { x: 140, y: 30 }, 'tiles')).toBe(1);
  expect(dropIndex(others, { x: 170, y: 40 }, 'tiles')).toBe(2);
  expect(dropIndex(others, { x: 60, y: 120 }, 'tiles')).toBe(3);
  expect(dropIndex(others, { x: 160, y: 40 }, 'tiles', true)).toBe(1);
  expect(dropIndex([], { x: 0, y: 0 }, 'tiles')).toBe(0);
});
