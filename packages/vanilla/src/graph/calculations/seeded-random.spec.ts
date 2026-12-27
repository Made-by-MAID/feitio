import { expect, test } from 'bun:test';
import { seededRandom } from './seeded-random.ts';

test('the same seed gives the same numbers, all in [0, 1)', () => {
  const a = seededRandom(7);
  const b = seededRandom(7);
  const first = [a(), a(), a()];
  expect([b(), b(), b()]).toEqual(first);
  expect(first.every((n) => n >= 0 && n < 1)).toBe(true);
  expect(seededRandom(8)()).not.toBe(first[0]);
});
