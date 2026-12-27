import { type Day, isDay, monthOf, monthWeeks, outOfRange } from './days.ts';

function utc(day: Day): Date {
  return new Date(`${day}T00:00:00Z`);
}

function capitalized(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

/** The month and year as a title: "Dezembro de 2026", "December 2026". */
export function monthLabel(month: Day, locale: string): string {
  return capitalized(
    new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      utc(month),
    ),
  );
}

/** A day said in full, for a screen reader: "sexta-feira, 18 de dezembro de 2026". */
export function dayLabel(day: Day, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' }).format(utc(day));
}

/** The day of the week of a day, in words: "Sexta-feira", "Friday". */
export function weekdayName(day: Day, locale: string): string {
  return capitalized(
    new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(utc(day)),
  );
}

/** The days of the week from Sunday, short over the columns ("Dom", "Sun") and long for abbr. */
export function weekdayHeads(locale: string): { short: string; long: string }[] {
  // 2026-12-13 is a Sunday.
  return Array.from({ length: 7 }, (_, i) => {
    const date = utc(`2026-12-${String(13 + i)}`);
    const short = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' })
      .format(date)
      .replace(/\.$/, '');
    const long = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(date);
    return { short: capitalized(short), long };
  });
}

export interface CalendarState {
  /** Any day of the month shown. */
  month: Day;
  today: Day;
  locale: string;
  /** The picked day. */
  value?: Day;
  min?: Day;
  max?: Day;
  /** A range's two ends (a DateRangeInput): the days between are marked. */
  start?: Day;
  end?: Day;
  /** The day that takes the keyboard (the one tab stop), when it is in the month shown. */
  focus?: Day;
}

export interface CalendarCell {
  day: Day;
  number: string;
  label: string;
  picked: boolean;
  today: boolean;
  disabled: boolean;
  /** A day of the month before or after, drawn to fill the week. */
  outside: boolean;
  range?: 'start' | 'end' | 'between';
  /** The one day in the Tab order. */
  focusable: boolean;
}

export interface CalendarView {
  title: string;
  weeks: { hidden: boolean; days: CalendarCell[] }[];
}

function rangeOf(day: Day, start?: Day, end?: Day): CalendarCell['range'] {
  if (start && day === start) return 'start';
  if (end && day === end) return 'end';
  if (start && end && day > start && day < end) return 'between';
  return undefined;
}

/**
 * What a Calendar shows for a month: its title and six weeks of days, each with what it needs to be
 * drawn and said (picked, today, out of range, in a range). A week with no day of the month is hidden.
 * One day takes the Tab: the focused one, else the pick, else today, else the first that can be picked.
 */
export function calendarView(state: CalendarState): CalendarView {
  const month = monthOf(state.month);
  const inMonth = (day: Day): boolean => monthOf(day) === month;
  const enabled = (day: Day): boolean => !outOfRange(day, state.min, state.max);
  const weeks = monthWeeks(month);
  const days = weeks.flat().filter(inMonth);
  const focus =
    [state.focus, state.value, state.start, state.today].find(
      (day): day is Day => !!day && isDay(day) && inMonth(day) && enabled(day),
    ) ??
    days.find(enabled) ??
    month;
  return {
    title: monthLabel(month, state.locale),
    weeks: weeks.map((week) => ({
      hidden: !week.some(inMonth),
      days: week.map((day) => ({
        day,
        number: String(Number(day.slice(8))),
        label: dayLabel(day, state.locale),
        picked: day === state.value || day === state.start || day === state.end,
        today: day === state.today,
        disabled: !enabled(day),
        outside: !inMonth(day),
        range: rangeOf(day, state.start, state.end),
        focusable: day === focus,
      })),
    })),
  };
}
