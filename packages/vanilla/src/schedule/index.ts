import { wireSchedules } from './actions/wire-schedules.ts';

export {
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
} from './calculations/schedule-dates.ts';
export {
  dayRows,
  dayState,
  itemsOn,
  kindOf,
  SCHEDULE_LABELS,
  type ScheduleDayState,
  type ScheduleRow,
  scheduleLabels,
} from './calculations/schedule-plan.ts';
export { dayLabel, fullDayLabel, rangeLabel, weekdayNames } from './calculations/schedule-words.ts';
export type {
  ScheduleGo,
  ScheduleItem,
  ScheduleKind,
  ScheduleLabels,
  ScheduleNavigateDetail,
  ScheduleSlot,
  ScheduleTone,
  ScheduleView,
} from './data/schedule.ts';

/**
 * The ScheduleCalendars of a page, or of a part of it: Earlier, Later, Back to today and the view
 * switch send feitio-schedule-navigate with { view, date, go }; the page draws the new range.
 */
export function schedules(window: Window, root: ParentNode = window.document): void {
  wireSchedules(window, root);
}
