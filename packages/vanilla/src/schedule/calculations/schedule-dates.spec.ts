import { expect, test } from 'bun:test';
import {
  addDays,
  addMonths,
  anchorOf,
  inView,
  isWeekend,
  monthStart,
  navigate,
  sundayOf,
  switchView,
  todayOf,
  visibleDays,
  weekdayOf,
  weeksOf,
} from './schedule-dates.ts';

test('days move across months and years', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
});

test('weeks start on Sunday', () => {
  expect(weekdayOf('2026-12-13')).toBe(0);
  expect(sundayOf('2026-12-16')).toBe('2026-12-13');
  expect(sundayOf('2026-12-13')).toBe('2026-12-13');
  expect(sundayOf('2026-12-19')).toBe('2026-12-13');
});

test('Saturday and Sunday are the weekend', () => {
  expect(isWeekend('2026-12-13')).toBe(true);
  expect(isWeekend('2026-12-19')).toBe(true);
  expect(isWeekend('2026-12-14')).toBe(false);
});

test('months start on the first and step across years', () => {
  expect(monthStart('2026-12-27')).toBe('2026-12-01');
  expect(addMonths('2026-12-27', 1)).toBe('2027-01-01');
  expect(addMonths('2026-01-31', -1)).toBe('2025-12-01');
});

test('a view is anchored on the Sunday of the week or the first of the month', () => {
  expect(anchorOf('weeks', '2026-12-16')).toBe('2026-12-13');
  expect(anchorOf('month', '2026-12-16')).toBe('2026-12-01');
});

test('two weeks are 14 days, Sunday to Saturday', () => {
  const days = visibleDays('weeks', '2026-12-16');
  expect(days).toHaveLength(14);
  expect(days[0]).toBe('2026-12-13');
  expect(days[13]).toBe('2026-12-26');
});

test('a month is drawn in whole weeks, Sunday to Saturday', () => {
  const december = visibleDays('month', '2026-12-16');
  expect(december[0]).toBe('2026-11-29');
  expect(december.at(-1)).toBe('2027-01-02');
  expect(december).toHaveLength(35);
  // February 2026 starts on a Sunday and ends on a Saturday: exactly four weeks.
  expect(visibleDays('month', '2026-02-10')).toHaveLength(28);
  // August 2026 starts on a Saturday: six weeks.
  expect(visibleDays('month', '2026-08-01')).toHaveLength(42);
});

test('the days are cut in rows of seven', () => {
  const weeks = weeksOf(visibleDays('weeks', '2026-12-13'));
  expect(weeks.map((w) => [w[0], w[6]])).toEqual([
    ['2026-12-13', '2026-12-19'],
    ['2026-12-20', '2026-12-26'],
  ]);
});

test('a day is in view within the two weeks, or within the month', () => {
  expect(inView('weeks', '2026-12-13', '2026-12-26')).toBe(true);
  expect(inView('weeks', '2026-12-13', '2026-12-27')).toBe(false);
  expect(inView('weeks', '2026-12-13', '2026-12-12')).toBe(false);
  expect(inView('month', '2026-12-01', '2026-12-31')).toBe(true);
  expect(inView('month', '2026-12-01', '2026-11-30')).toBe(false);
});

test('Earlier and Later move two weeks, or a month; Back to today comes home', () => {
  expect(navigate('weeks', '2026-12-13', '2026-12-27', 'later')).toBe('2026-12-27');
  expect(navigate('weeks', '2026-12-16', '2026-12-27', 'earlier')).toBe('2026-11-29');
  expect(navigate('month', '2026-12-01', '2026-12-27', 'later')).toBe('2027-01-01');
  expect(navigate('month', '2026-12-01', '2026-12-27', 'earlier')).toBe('2026-11-01');
  expect(navigate('weeks', '2026-11-01', '2026-12-27', 'today')).toBe('2026-12-27');
  expect(navigate('month', '2026-11-01', '2026-12-27', 'today')).toBe('2026-12-01');
});

test('today is the local calendar day', () => {
  expect(todayOf(new Date(2026, 11, 7, 23, 30))).toBe('2026-12-07');
});

test('the other view starts around today when the calendar is at today, else where it is', () => {
  expect(switchView('weeks', '2026-12-27', '2026-12-28', 'month')).toBe('2026-12-01');
  expect(switchView('month', '2026-12-01', '2026-12-28', 'weeks')).toBe('2026-12-27');
  expect(switchView('month', '2026-11-01', '2026-12-28', 'weeks')).toBe('2026-11-01');
  expect(switchView('weeks', '2026-10-25', '2026-12-28', 'month')).toBe('2026-10-01');
});
