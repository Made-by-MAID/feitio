import type { ScheduleGo, ScheduleView } from '../data/schedule.ts';

/**
 * The days a ScheduleCalendar shows, as ISO dates (YYYY-MM-DD) counted in UTC, so no time zone and
 * no daylight saving moves a day. Weeks always start on Sunday.
 */

const DAY = 86_400_000;

function time(day: string): number {
  const [year, month, date] = day.split('-').map(Number);
  return Date.UTC(year ?? 1970, (month ?? 1) - 1, date ?? 1);
}

function iso(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** The day n days after (or before, negative) this one. */
export function addDays(day: string, n: number): string {
  return iso(time(day) + n * DAY);
}

/** The day of the week: 0 is Sunday, 6 Saturday. */
export function weekdayOf(day: string): number {
  return new Date(time(day)).getUTCDay();
}

/** Saturday or Sunday. */
export function isWeekend(day: string): boolean {
  const weekday = weekdayOf(day);
  return weekday === 0 || weekday === 6;
}

/** The Sunday that starts this day's week. */
export function sundayOf(day: string): string {
  return addDays(day, -weekdayOf(day));
}

/** The first day of this day's month. */
export function monthStart(day: string): string {
  return `${day.slice(0, 7)}-01`;
}

/** The first day of the month n months after (or before) this day's. */
export function addMonths(day: string, n: number): string {
  const date = new Date(time(monthStart(day)));
  date.setUTCMonth(date.getUTCMonth() + n);
  return iso(date.getTime());
}

/** Where a view starts for a day: the Sunday of its week, or the first of its month. */
export function anchorOf(view: ScheduleView, day: string): string {
  return view === 'month' ? monthStart(day) : sundayOf(day);
}

/** Every day the view draws: two weeks from Sunday, or the month's weeks from Sunday to Saturday. */
export function visibleDays(view: ScheduleView, anchor: string): string[] {
  const start = sundayOf(anchorOf(view, anchor));
  const end =
    view === 'month' ? addDays(sundayOf(addDays(addMonths(anchor, 1), -1)), 6) : addDays(start, 13);
  const days: string[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  return days;
}

/** The days in rows of seven, Sunday to Saturday. */
export function weeksOf(days: readonly string[]): string[][] {
  const weeks: string[][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  return weeks;
}

/** Whether the view shows this day as its own: within the two weeks, or within the month. */
export function inView(view: ScheduleView, anchor: string, day: string): boolean {
  if (view === 'month') return day.slice(0, 7) === anchor.slice(0, 7);
  const start = sundayOf(anchor);
  return day >= start && day <= addDays(start, 13);
}

/** The anchor after Earlier (two weeks or a month back), Later, or Back to today. */
export function navigate(
  view: ScheduleView,
  anchor: string,
  today: string,
  go: ScheduleGo,
): string {
  if (go === 'today') return anchorOf(view, today);
  const step = go === 'later' ? 1 : -1;
  return view === 'month' ? addMonths(anchor, step) : addDays(sundayOf(anchor), 14 * step);
}

/** Today on the person's own calendar, as an ISO date. */
export function todayOf(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const date = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${date}`;
}

/**
 * The anchor of the other view: around today when the calendar is at today, else where it is (the
 * month of the two weeks' Sunday, or the two weeks from the first of the month).
 */
export function switchView(
  view: ScheduleView,
  anchor: string,
  today: string,
  next: ScheduleView,
): string {
  const atToday = navigate(view, anchor, today, 'today') === anchor;
  return anchorOf(next, atToday ? today : anchor);
}
