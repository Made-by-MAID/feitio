import type { ScheduleView } from '../data/schedule.ts';
import { addDays, anchorOf, sundayOf } from './schedule-dates.ts';

/**
 * A ScheduleCalendar's dates in words, in the page's language. Only single dates go through Intl,
 * never formatRange, so the server and the browser write the same text.
 */

function format(locale: string, day: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

function capitalize(text: string, locale: string): string {
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}

/** The days of the week, short, Sunday first. */
export function weekdayNames(locale: string): string[] {
  // 2026-12-13 is a Sunday.
  return Array.from({ length: 7 }, (_, i) =>
    format(locale, addDays('2026-12-13', i), { weekday: 'short' }),
  );
}

/** A day and its month, short ("13 Dec"). */
export function dayLabel(day: string, locale: string): string {
  return format(locale, day, { day: 'numeric', month: 'short' });
}

/** The whole date, for a screen reader ("Sunday, December 13, 2026"). */
export function fullDayLabel(day: string, locale: string): string {
  return format(locale, day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** Where the view is: the two weeks' first and last day, or the month and its year. */
export function rangeLabel(view: ScheduleView, anchor: string, locale: string): string {
  if (view === 'month')
    return capitalize(
      format(locale, anchorOf('month', anchor), { month: 'long', year: 'numeric' }),
      locale,
    );
  const start = sundayOf(anchor);
  return `${dayLabel(start, locale)} – ${dayLabel(addDays(start, 13), locale)}`;
}
