/** How a Timestamp reads: the words shown, the full moment, the machine value, and if it is relative. */
export interface TimestampText {
  text: string;
  /** The exact moment in full, for the hover and for screen readers. */
  exact: string;
  /** The datetime attribute: the instant (ISO), or the day for a date without a time. */
  datetime: string;
  /** Whether the words are relative (now, minutes ago, today, yesterday): they need the exact one. */
  relative: boolean;
}

export interface TimestampOptions {
  /** The language of the words (Intl), Portuguese by default. */
  lang?: string;
  /** The zone the day and the hour are read in: São Paulo's by default. */
  timeZone?: string;
}

const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** The calendar day of an instant in a zone, as a count of days (to compare two days). */
function dayNumber(date: Date, timeZone: string): number {
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', { timeZone })
    .format(date)
    .split('-')
    .map(Number);
  return Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1) / (24 * HOUR);
}

/**
 * The words of a moment as a person reads it: now, minutes ago, today or yesterday with the time,
 * then the date (with the weekday and the time; the year only when it is not this year), in the
 * language asked and in São Paulo's time unless another zone is given. A day without a time
 * ("2026-12-17") is that day in any zone and has no hour.
 */
export function timestampText(
  value: Date | string,
  now: Date,
  { lang = 'pt-BR', timeZone = 'America/Sao_Paulo' }: TimestampOptions = {},
): TimestampText {
  const dayOnly = typeof value === 'string' && DAY_ONLY.test(value);
  const date = dayOnly ? new Date(`${value}T12:00:00Z`) : new Date(value);
  if (Number.isNaN(date.getTime())) return { text: '—', exact: '', datetime: '', relative: false };
  const zone = dayOnly ? 'UTC' : timeZone;
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lang, { timeZone: zone, hourCycle: 'h23', ...options }).format(date);
  const clock = { hour: '2-digit', minute: '2-digit' } as const;
  const exact = format({
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(dayOnly ? {} : clock),
  });
  const datetime = dayOnly ? (value as string) : date.toISOString();
  const relative = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  const away = date.getTime() - now.getTime();
  if (!dayOnly && Math.abs(away) < MINUTE)
    return { text: relative.format(0, 'second'), exact, datetime, relative: true };
  if (!dayOnly && Math.abs(away) < HOUR)
    return {
      text: relative.format(Math.trunc(away / MINUTE), 'minute'),
      exact,
      datetime,
      relative: true,
    };
  const days = dayNumber(date, zone) - dayNumber(now, dayOnly ? timeZone : zone);
  if (Math.abs(days) <= 1) {
    const day = relative.format(days, 'day');
    return { text: dayOnly ? day : `${day}, ${format(clock)}`, exact, datetime, relative: true };
  }
  const thisYear =
    format({ year: 'numeric' }) ===
    new Intl.DateTimeFormat(lang, { timeZone, year: 'numeric' }).format(now);
  const text = thisYear
    ? // The date and the time apart, joined by a comma: the joint ICU writes differs between systems.
      [
        format({ weekday: 'short', day: 'numeric', month: 'short' }),
        ...(dayOnly ? [] : [format(clock)]),
      ].join(', ')
    : format({ day: 'numeric', month: 'short', year: 'numeric' });
  return { text, exact, datetime, relative: false };
}
