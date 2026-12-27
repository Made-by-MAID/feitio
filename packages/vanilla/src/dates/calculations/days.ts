/**
 * Days as text, YYYY-MM-DD: the value a DateInput keeps and a Calendar picks. Typed and shown the
 * Brazilian way, dd/mm/yyyy; the weeks start on Sunday.
 */
export type Day = string;

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

function parts(day: Day): [number, number, number] {
  const [, y, m, d] = DAY.exec(day) ?? [];
  return [Number(y), Number(m), Number(d)];
}

function fromDate(date: Date): Day {
  return date.toISOString().slice(0, 10);
}

function toDate(day: Day): Date {
  const [y, m, d] = parts(day);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Whether the text is a day that exists, like 2026-02-28 (and not 2026-02-30). */
export function isDay(text: string): boolean {
  if (!DAY.test(text)) return false;
  const [y, m, d] = parts(text);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** The day `amount` days after (or before, when negative). */
export function addDays(day: Day, amount: number): Day {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return fromDate(date);
}

/** The same day `amount` months on; the 31st of a shorter month becomes its last day. */
export function addMonths(day: Day, amount: number): Day {
  const [y, m, d] = parts(day);
  const first = new Date(Date.UTC(y, m - 1 + amount, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(d, last));
  return fromDate(first);
}

/** The first day of the day's month. */
export function monthOf(day: Day): Day {
  return `${day.slice(0, 7)}-01`;
}

/** The day of the week, 0 for Sunday. */
export function weekdayOf(day: Day): number {
  return toDate(day).getUTCDay();
}

/** Today where the person is meant to be (São Paulo by default), at the moment given. */
export function todayIn(now: Date, timeZone = 'America/Sao_Paulo'): Day {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** What is typed, as dd/mm/yyyy: only digits count, and the slashes come in as they are typed. */
export function maskDay(typed: string): string {
  const digits = typed.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/** The day a typed dd/mm/yyyy means, or undefined when it is not whole or does not exist. */
export function parseTypedDay(text: string): Day | undefined {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match) return undefined;
  const day = `${match[3]}-${match[2]}-${match[1]}`;
  return isDay(day) ? day : undefined;
}

/** A day as it is shown and typed: dd/mm/yyyy. Empty for anything that is not a day. */
export function formatDay(day: Day | undefined): string {
  if (!day || !isDay(day)) return '';
  const [y, m, d] = day.split('-');
  return `${d}/${m}/${y}`;
}

/** Whether the day falls before min or after max (either may be missing). */
export function outOfRange(day: Day, min?: Day, max?: Day): boolean {
  return (
    (min !== undefined && min !== '' && day < min) || (max !== undefined && max !== '' && day > max)
  );
}

/** The day itself, or the nearest limit when it falls outside them. */
export function clampDay(day: Day, min?: Day, max?: Day): Day {
  if (min && day < min) return min;
  if (max && day > max) return max;
  return day;
}

/** How many days from one day to another, both counted: 18 to 23 is 6. Zero when backwards. */
export function daysInRange(from: Day, to: Day): number {
  const span = Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86_400_000) + 1;
  return Math.max(0, span);
}

/** The six weeks a month is drawn in, Sunday first: the month, with the days around it. */
export function monthWeeks(month: Day): Day[][] {
  const first = monthOf(month);
  const start = addDays(first, -weekdayOf(first));
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)),
  );
}

/**
 * Where the focus goes in a calendar after a key: the arrows a day or a week, Page Up and Page Down
 * a month, Home and End the week's first and last day. Undefined for any other key.
 */
export function calendarMove(key: string, day: Day): Day | undefined {
  switch (key) {
    case 'ArrowLeft':
      return addDays(day, -1);
    case 'ArrowRight':
      return addDays(day, 1);
    case 'ArrowUp':
      return addDays(day, -7);
    case 'ArrowDown':
      return addDays(day, 7);
    case 'PageUp':
      return addMonths(day, -1);
    case 'PageDown':
      return addMonths(day, 1);
    case 'Home':
      return addDays(day, -weekdayOf(day));
    case 'End':
      return addDays(day, 6 - weekdayOf(day));
    default:
      return undefined;
  }
}
