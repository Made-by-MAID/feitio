import { expect, test } from 'bun:test';
import { calendarView, dayLabel, monthLabel, weekdayHeads, weekdayName } from './calendar.ts';
import { daysWords, fillWords } from './words.ts';

test('the month, the day and the weekday in words, in the language given', () => {
  expect(monthLabel('2026-12-01', 'pt-BR')).toBe('Dezembro de 2026');
  expect(monthLabel('2026-12-01', 'en')).toBe('December 2026');
  expect(dayLabel('2026-12-18', 'pt-BR')).toBe('sexta-feira, 18 de dezembro de 2026');
  expect(weekdayName('2026-12-18', 'pt-BR')).toBe('Sexta-feira');
  expect(weekdayName('2026-12-18', 'en')).toBe('Friday');
});

test('the week starts on Sunday, short over the columns and long for the abbr', () => {
  const pt = weekdayHeads('pt-BR');
  expect(pt).toHaveLength(7);
  expect(pt[0]).toEqual({ short: 'Dom', long: 'domingo' });
  expect(pt[6]?.short).toBe('Sáb');
  expect(weekdayHeads('en')[1]).toEqual({ short: 'Mon', long: 'Monday' });
});

const base = { month: '2026-12-01', today: '2026-12-13', locale: 'en' };

function cell(view: ReturnType<typeof calendarView>, day: string) {
  return view.weeks.flatMap((w) => w.days).find((d) => d.day === day);
}

test('one date: today marked, the pick marked, the past out of range, a single tab stop', () => {
  const view = calendarView({ ...base, value: '2026-12-18', min: '2026-12-13' });
  expect(view.title).toBe('December 2026');
  expect(view.weeks).toHaveLength(6);
  // December 2026 fills five weeks; the sixth (January only) is hidden.
  expect(view.weeks.map((w) => w.hidden)).toEqual([false, false, false, false, false, true]);
  expect(cell(view, '2026-12-13')).toMatchObject({ today: true, picked: false, disabled: false });
  expect(cell(view, '2026-12-18')).toMatchObject({ picked: true, focusable: true, number: '18' });
  expect(cell(view, '2026-12-12')?.disabled).toBe(true);
  expect(cell(view, '2026-11-29')).toMatchObject({ outside: true, disabled: true });
  expect(cell(view, '2026-12-18')?.label).toBe('Friday, December 18, 2026');
  expect(view.weeks.flatMap((w) => w.days).filter((d) => d.focusable)).toHaveLength(1);
});

test('the tab stop: the focused day, else the pick, else today, else the first day that can be picked', () => {
  expect(
    cell(calendarView({ ...base, value: '2026-12-18', focus: '2026-12-19' }), '2026-12-19')
      ?.focusable,
  ).toBe(true);
  expect(cell(calendarView({ ...base }), '2026-12-13')?.focusable).toBe(true);
  // A pick in another month does not count; today is not in January either: the first day is.
  expect(
    cell(calendarView({ ...base, month: '2027-01-01', value: '2026-12-18' }), '2027-01-01')
      ?.focusable,
  ).toBe(true);
  // Nothing before the 5th can be picked: the 5th takes the tab.
  expect(
    cell(calendarView({ ...base, month: '2027-01-01', min: '2027-01-05' }), '2027-01-05')
      ?.focusable,
  ).toBe(true);
  // A focus out of range does not count.
  expect(
    cell(calendarView({ ...base, focus: '2026-12-02', min: '2026-12-10' }), '2026-12-13')
      ?.focusable,
  ).toBe(true);
  // Nothing in the month can be picked: its first day keeps the tab, disabled.
  const none = calendarView({ ...base, max: '2026-11-01' });
  expect(
    none.weeks
      .flatMap((w) => w.days)
      .filter((d) => d.focusable)
      .map((d) => d.day),
  ).toEqual(['2026-12-01']);
});

test('a range: both ends picked, the days between marked', () => {
  const view = calendarView({ ...base, start: '2026-12-18', end: '2026-12-23' });
  expect(cell(view, '2026-12-18')).toMatchObject({ picked: true, range: 'start', focusable: true });
  expect(cell(view, '2026-12-20')).toMatchObject({ picked: false, range: 'between' });
  expect(cell(view, '2026-12-23')).toMatchObject({ picked: true, range: 'end' });
  expect(cell(view, '2026-12-24')?.range).toBeUndefined();
  // Only one end so far: no days between.
  expect(cell(calendarView({ ...base, start: '2026-12-18' }), '2026-12-20')?.range).toBeUndefined();
});

test('words: a sentence filled in, and one day or many', () => {
  expect(fillWords('To ({to}) is before From ({from}).', { from: '18/12', to: '10/12' })).toBe(
    'To (10/12) is before From (18/12).',
  );
  expect(fillWords('{x} stays', {})).toBe('{x} stays');
  expect(daysWords(1, '1 day', '{n} days')).toBe('1 day');
  expect(daysWords(6, '1 day', '{n} days')).toBe('6 days');
});
