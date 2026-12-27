import { expect, test } from 'bun:test';
import { barShare, barWidth, initials, segmentShares } from './figures.ts';

test('a bar fills its value over the max, never past the ends, and nothing that is not a number', () => {
  expect(barShare(3, 5)).toBe(0.6);
  expect(barShare(0.81, 1)).toBe(0.81);
  expect(barShare(12, 10)).toBe(1);
  expect(barShare(-2, 10)).toBe(0);
  expect(barShare(4, 0)).toBe(0);
  expect(barShare(Number.NaN, 10)).toBe(0);
});

test('the width is a percentage with two decimals at most', () => {
  expect(barWidth(0.6)).toBe('60%');
  expect(barWidth(2 / 3)).toBe('66.67%');
  expect(barWidth(0)).toBe('0%');
});

const parts = [
  { label: 'Ideas', value: 4, tone: 'soft' },
  { label: 'Draft', value: 2, tone: 'warn' },
  { label: 'Art', value: 1, tone: 'accent' },
  { label: 'Scheduled', value: 3, tone: 'ink' },
  { label: 'Published', value: 18, tone: 'ok' },
] as const;

test('each part gets its share, the rounded ones adding up to 100, and where it starts', () => {
  const shares = segmentShares(parts, 'Other');
  expect(shares.map((s) => s.percent)).toEqual([14, 7, 4, 11, 64]);
  expect(shares.reduce((sum, s) => sum + s.percent, 0)).toBe(100);
  expect(shares[0]).toMatchObject({ label: 'Ideas', start: 0, share: 4 / 28 });
  expect(shares[1]?.start).toBeCloseTo(4 / 28);
});

test('past five parts, the fifth on become Other, which adds them up', () => {
  const many = [...parts, { label: 'Late', value: 2, tone: 'error' as const }];
  const shares = segmentShares(many, 'Other');
  expect(shares.map((s) => s.label)).toEqual(['Ideas', 'Draft', 'Art', 'Scheduled', 'Other']);
  expect(shares[4]).toMatchObject({ value: 20, tone: 'other' });
});

test('a whole of nothing shares nothing', () => {
  expect(segmentShares([{ label: 'A', value: 0, tone: 'ink' }], 'Other')).toEqual([
    { label: 'A', value: 0, tone: 'ink', share: 0, start: 0, percent: 0 },
  ]);
});

test('initials are the first letters of the first and last names', () => {
  expect(initials('Henrique Artur')).toBe('HA');
  expect(initials('  maria  da   silva ')).toBe('MS');
  expect(initials('MAID')).toBe('M');
  expect(initials('Élio')).toBe('É');
  expect(initials('')).toBe('');
});
