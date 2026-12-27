/**
 * What a ScheduleCalendar shows: the data is the page's, the calendar only places it. A day is an ISO
 * date (YYYY-MM-DD) with no time zone: the calendar never moves a post across midnight.
 */

/** Two weeks, Sunday to Saturday, or the month (Sunday first). */
export type ScheduleView = 'weeks' | 'month';

/** Where Earlier, Later and Back to today go. */
export type ScheduleGo = 'earlier' | 'later' | 'today';

/**
 * The ground a kind gives its chip in the month and its Tag in the weeks: ok (new), warn (moves),
 * faded (done, published: a dashed line, soft ink) or none, plain paper.
 */
export type ScheduleTone = 'ok' | 'warn' | 'faded';

/** A kind of item ("New", "Scheduled"): its id (what items name), its words and its ground. */
export interface ScheduleKind {
  id: string;
  label: string;
  tone?: ScheduleTone;
}

/**
 * A time a post may take, drawn as a dashed slot while it is free. On one date, on a weekday (0 is
 * Sunday, 6 Saturday) every week, or every day when it names neither. The order given is the order
 * shown (the best time first).
 */
export interface ScheduleSlot {
  time: string;
  date?: string;
  weekday?: number;
}

/**
 * Something set in time: its day, its time (it sits in the slot with the same time; without a slot it
 * makes its own row), its title, its kind, a note ("was Tue 22 Dec, 11:00") and a link that opens it.
 */
export interface ScheduleItem {
  date: string;
  time?: string;
  title: string;
  kind?: string;
  note?: string;
  href?: string;
}

/** The words of the toolbar. */
export interface ScheduleLabels {
  /** The view switch's name. */
  show: string;
  weeks: string;
  month: string;
  earlier: string;
  later: string;
  today: string;
}

/** What feitio-schedule-navigate and feitio-schedule-view carry: where the calendar should go. */
export interface ScheduleNavigateDetail {
  view: ScheduleView;
  /** The new anchor: the first Sunday of the two weeks, or the first day of the month. */
  date: string;
  /** What asked for it: a step, Back to today, or the view switch. */
  go: ScheduleGo | 'view';
}
