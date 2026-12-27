import { expect, test } from 'bun:test';
import { tabEdges, tabScrollFor } from './tab-scroll.ts';

test('the soft edges show only on the sides where there is more to scroll', () => {
  expect(tabEdges(0, 300, 300)).toEqual({ start: false, end: false });
  expect(tabEdges(0, 300, 600)).toEqual({ start: false, end: true });
  expect(tabEdges(150, 300, 600)).toEqual({ start: true, end: true });
  expect(tabEdges(300, 300, 600)).toEqual({ start: true, end: false });
  // A pixel or two of rounding is not more.
  expect(tabEdges(298, 300, 600)).toEqual({ start: true, end: false });
  expect(tabEdges(1, 300, 600)).toEqual({ start: false, end: true });
  // Right to left, the scroll runs negative: the same edges by its size.
  expect(tabEdges(-150, 300, 600)).toEqual({ start: true, end: true });
});

test('the current tab is scrolled into view with room around it, and only when it is out', () => {
  // Already in view: the row stays where it is.
  expect(tabScrollFor({ start: 20, end: 80 }, 0, 300, 600, 24)).toBe(0);
  // Past the end: scrolled until its end and the room show.
  expect(tabScrollFor({ start: 400, end: 480 }, 0, 300, 600, 24)).toBe(204);
  // Before the start: scrolled back to it, less the room.
  expect(tabScrollFor({ start: 40, end: 100 }, 200, 300, 600, 24)).toBe(16);
  // Never past the ends of the row.
  expect(tabScrollFor({ start: 560, end: 600 }, 0, 300, 600, 24)).toBe(300);
  expect(tabScrollFor({ start: 0, end: 50 }, 100, 300, 600, 24)).toBe(0);
});
