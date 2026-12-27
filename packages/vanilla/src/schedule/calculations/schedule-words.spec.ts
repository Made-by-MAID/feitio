import { expect, test } from 'bun:test';
import { dayLabel, fullDayLabel, rangeLabel, weekdayNames } from './schedule-words.ts';

test('the week starts on Sunday, in the page’s language', () => {
  expect(weekdayNames('en')).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  expect(weekdayNames('pt-BR')[0]).toBe('dom.');
});

test('a day is written short, and whole for screen readers', () => {
  expect(dayLabel('2026-12-13', 'en-GB')).toBe('13 Dec');
  expect(fullDayLabel('2026-12-13', 'en')).toBe('Sunday, December 13, 2026');
});

test('the range says the two weeks, Sunday to Saturday', () => {
  expect(rangeLabel('weeks', '2026-12-16', 'en-GB')).toBe('13 Dec – 26 Dec');
});

test('the range says the month and its year, with a capital', () => {
  expect(rangeLabel('month', '2026-11-20', 'en')).toBe('November 2026');
  expect(rangeLabel('month', '2026-12-01', 'pt-BR')).toBe('Dezembro de 2026');
});
