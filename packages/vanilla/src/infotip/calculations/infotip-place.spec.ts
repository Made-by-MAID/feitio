import { expect, test } from 'bun:test';
import { tipPlace } from './infotip-place.ts';

const WINDOW = { width: 1000, height: 800 };
const BUBBLE = { width: 288, height: 80 };

test('below the "i", touching it, the point under its middle', () => {
  expect(tipPlace({ left: 200, top: 100, width: 18, height: 18 }, BUBBLE, WINDOW, 6, 8)).toEqual({
    left: 194,
    top: 124,
    below: true,
    arrow: 15,
  });
});

test('above when there is no room below', () => {
  const place = tipPlace({ left: 200, top: 740, width: 18, height: 18 }, BUBBLE, WINDOW, 6, 8);
  expect(place.below).toBe(false);
  expect(place.top).toBe(740 - 6 - 80);
});

test('below anyway when there is no room above either', () => {
  const place = tipPlace(
    { left: 200, top: 50, width: 18, height: 18 },
    { width: 288, height: 780 },
    WINDOW,
    6,
    8,
  );
  expect(place.below).toBe(true);
});

test('kept inside the window, the point still under the "i"', () => {
  const right = tipPlace({ left: 980, top: 100, width: 18, height: 18 }, BUBBLE, WINDOW, 6, 8);
  expect(right.left).toBe(1000 - 288 - 8);
  expect(right.arrow).toBe(288 - 12);
  const left = tipPlace({ left: 2, top: 100, width: 18, height: 18 }, BUBBLE, WINDOW, 6, 8);
  expect(left.left).toBe(8);
  expect(left.arrow).toBe(12);
});

test('a window narrower than the bubble keeps the margin on the left', () => {
  expect(
    tipPlace(
      { left: 100, top: 100, width: 18, height: 18 },
      BUBBLE,
      { width: 200, height: 800 },
      6,
      8,
    ).left,
  ).toBe(8);
});
