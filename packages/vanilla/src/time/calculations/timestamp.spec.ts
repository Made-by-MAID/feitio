import { expect, test } from 'bun:test';
import { timestampText } from './timestamp.ts';

// 27 Dec 2026, 12:00 in São Paulo (UTC-3).
const now = new Date('2026-12-27T15:00:00Z');

test('under a minute is now; under an hour, minutes ago; both relative', () => {
  expect(timestampText('2026-12-27T14:59:30Z', now)).toMatchObject({
    text: 'agora',
    relative: true,
  });
  expect(timestampText('2026-12-27T14:57:00Z', now, { lang: 'en' })).toMatchObject({
    text: '3 minutes ago',
    relative: true,
  });
  expect(timestampText('2026-12-27T15:10:00Z', now, { lang: 'en' }).text).toBe('in 10 minutes');
});

test('the same day is today with the time; the day before, yesterday; the day after, tomorrow', () => {
  expect(timestampText('2026-12-27T12:12:00Z', now, { lang: 'en' }).text).toBe('today, 09:12');
  expect(timestampText('2026-12-27T00:14:00Z', now, { lang: 'en' }).text).toBe('yesterday, 21:14');
  expect(timestampText('2026-12-28T12:00:00Z', now).text).toBe('amanhã, 09:00');
});

test('further away, the date with the weekday and the time; the year only when it is not this one', () => {
  const thursday = timestampText('2026-12-17T12:00:00Z', now, { lang: 'en' });
  expect(thursday.text).toBe('Thu, Dec 17 at 09:00');
  expect(thursday.relative).toBe(false);
  expect(timestampText('2025-12-18T12:00:00Z', now, { lang: 'en' }).text).toBe('Dec 18, 2025');
});

test('the exact moment is written out in full in São Paulo, and datetime keeps the instant', () => {
  const stamp = timestampText(new Date('2026-12-27T12:12:00Z'), now);
  expect(stamp.exact).toBe('domingo, 27 de dezembro de 2026 às 09:12');
  expect(stamp.datetime).toBe('2026-12-27T12:12:00.000Z');
});

test('a day without a time stays that day in any zone, with no hour', () => {
  expect(timestampText('2026-12-27', now, { lang: 'en' })).toEqual({
    text: 'today',
    exact: 'Sunday, December 27, 2026',
    datetime: '2026-12-27',
    relative: true,
  });
  expect(timestampText('2026-12-17', now, { lang: 'en' }).text).toBe('Thu, Dec 17');
  expect(timestampText('2025-03-01', now, { lang: 'en' }).text).toBe('Mar 1, 2025');
});

test('another zone moves the day and the hour', () => {
  expect(timestampText('2026-12-27T12:12:00Z', now, { lang: 'en', timeZone: 'UTC' }).text).toBe(
    'today, 12:12',
  );
});

test('what is not a date says so with a dash, not a crash', () => {
  expect(timestampText('soon', now)).toEqual({
    text: '—',
    exact: '',
    datetime: '',
    relative: false,
  });
});
