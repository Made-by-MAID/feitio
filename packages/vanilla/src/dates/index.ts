import { wireDates } from './actions/wire-dates.ts';

export {
  type CalendarCell,
  type CalendarState,
  type CalendarView,
  calendarView,
  dayLabel,
  monthLabel,
  weekdayHeads,
  weekdayName,
} from './calculations/calendar.ts';
export {
  addDays,
  addMonths,
  type Day,
  daysInRange,
  formatDay,
  isDay,
  maskDay,
  monthOf,
  outOfRange,
  parseTypedDay,
  todayIn,
} from './calculations/days.ts';
export { daysWords, fillWords } from './calculations/words.ts';

/** The DateInputs, Calendars and DateRangeInputs of a page: typing, the popover, the keyboard. */
export function dates(window: Window, root: Document | HTMLElement = window.document): void {
  wireDates(window, root);
}
