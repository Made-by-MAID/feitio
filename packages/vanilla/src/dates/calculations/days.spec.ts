import { expect, test } from 'bun:test';
import {
  addDays,
  addMonths,
  calendarMove,
  clampDay,
  daysInRange,
  formatDay,
  isDay,
  maskDay,
  monthOf,
  monthWeeks,
  outOfRange,
  parseTypedDay,
  todayIn,
  weekdayOf,
} from './days.ts';

test('a day is YYYY-MM-DD and must exist', () => {
  expect(isDay('2026-12-18')).toBe(true);
  expect(isDay('2028-02-29')).toBe(true);
  expect(isDay('2026-02-29')).toBe(false);
  expect(isDay('2026-13-01')).toBe(false);
  expect(isDay('18/12/2026')).toBe(false);
});

test('days and months move across the edges of months and years', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
  expect(addMonths('2026-01-15', -1)).toBe('2025-12-15');
  expect(monthOf('2026-12-18')).toBe('2026-12-01');
  expect(weekdayOf('2026-12-13')).toBe(0);
  expect(weekdayOf('2026-12-18')).toBe(5);
});

test('today is the day in São Paulo, not in UTC', () => {
  // 02:00 UTC on the 19th is still 23:00 on the 18th in São Paulo.
  expect(todayIn(new Date('2026-12-19T02:00:00Z'))).toBe('2026-12-18');
  expect(todayIn(new Date('2026-12-19T02:00:00Z'), 'UTC')).toBe('2026-12-19');
});

test('typing gets its slashes as it goes, and only digits count', () => {
  expect(maskDay('1')).toBe('1');
  expect(maskDay('18')).toBe('18');
  expect(maskDay('181')).toBe('18/1');
  expect(maskDay('1812')).toBe('18/12');
  expect(maskDay('18122')).toBe('18/12/2');
  expect(maskDay('18/12/2026')).toBe('18/12/2026');
  expect(maskDay('18122026999')).toBe('18/12/2026');
  expect(maskDay('ab')).toBe('');
});

test('a typed date is a day only when whole and real; a day shows as dd/mm/yyyy', () => {
  expect(parseTypedDay('18/12/2026')).toBe('2026-12-18');
  expect(parseTypedDay(' 18/12/2026 ')).toBe('2026-12-18');
  expect(parseTypedDay('31/02/2026')).toBeUndefined();
  expect(parseTypedDay('18/12/26')).toBeUndefined();
  expect(formatDay('2026-12-18')).toBe('18/12/2026');
  expect(formatDay('')).toBe('');
  expect(formatDay(undefined)).toBe('');
  expect(formatDay('2026-02-30')).toBe('');
});

test('limits: out of range and the nearest day inside', () => {
  expect(outOfRange('2026-12-01', '2026-12-13')).toBe(true);
  expect(outOfRange('2026-12-31', undefined, '2026-12-24')).toBe(true);
  expect(outOfRange('2026-12-18', '2026-12-13', '2026-12-24')).toBe(false);
  expect(outOfRange('2026-12-18', '', '')).toBe(false);
  expect(clampDay('2026-12-01', '2026-12-13')).toBe('2026-12-13');
  expect(clampDay('2026-12-31', undefined, '2026-12-24')).toBe('2026-12-24');
  expect(clampDay('2026-12-18', '2026-12-13', '2026-12-24')).toBe('2026-12-18');
});

test('a range counts both of its ends; backwards it has none', () => {
  expect(daysInRange('2026-12-18', '2026-12-23')).toBe(6);
  expect(daysInRange('2026-12-18', '2026-12-18')).toBe(1);
  expect(daysInRange('2026-12-31', '2027-01-01')).toBe(2);
  expect(daysInRange('2026-12-23', '2026-12-18')).toBe(0);
});

test('a month is six weeks from the Sunday on or before its first day', () => {
  const weeks = monthWeeks('2026-12-18');
  expect(weeks).toHaveLength(6);
  expect(weeks[0]?.[0]).toBe('2026-11-29');
  expect(weeks[0]?.[2]).toBe('2026-12-01');
  expect(weeks[5]?.[6]).toBe('2027-01-09');
  // A month that starts on a Sunday starts on its first day.
  expect(monthWeeks('2026-11-01')[0]?.[0]).toBe('2026-11-01');
});

test('the keys move the focus a day, a week, a month, or to the week’s ends', () => {
  expect(calendarMove('ArrowLeft', '2026-12-01')).toBe('2026-11-30');
  expect(calendarMove('ArrowRight', '2026-12-18')).toBe('2026-12-19');
  expect(calendarMove('ArrowUp', '2026-12-18')).toBe('2026-12-11');
  expect(calendarMove('ArrowDown', '2026-12-18')).toBe('2026-12-25');
  expect(calendarMove('PageUp', '2026-12-18')).toBe('2026-11-18');
  expect(calendarMove('PageDown', '2026-12-18')).toBe('2027-01-18');
  expect(calendarMove('Home', '2026-12-18')).toBe('2026-12-13');
  expect(calendarMove('End', '2026-12-18')).toBe('2026-12-19');
  expect(calendarMove('Enter', '2026-12-18')).toBeUndefined();
});
