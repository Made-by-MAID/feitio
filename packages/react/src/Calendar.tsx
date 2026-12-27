import { calendarView, monthOf, todayIn, weekdayHeads } from '@feitio/vanilla/dates/source';
import { type ReactElement, useRef } from 'react';
import { useFeitioEvent } from './actions/use-feitio-event.ts';
import { usePageBehavior } from './actions/use-page-behavior.ts';
import { wireDates } from './actions/wire.ts';
import { Icon } from './Icon.tsx';

export interface CalendarProps {
  /** The picked day, YYYY-MM-DD. */
  value?: string;
  /** The first and the last day that can be picked. */
  min?: string;
  max?: string;
  /** Today, YYYY-MM-DD; by default today in São Paulo. */
  today?: string;
  /** The month shown (any of its days); by default the pick's, else today's. */
  month?: string;
  /** The language of the month's and the days' names: "pt-BR" by default. */
  locale?: string;
  /** Shows a range: its two ends and the days between. */
  range?: boolean;
  start?: string;
  end?: string;
  prevLabel?: string;
  nextLabel?: string;
  sprite?: string;
  /** A day was picked (a click, or Enter). */
  onPick?: (day: string) => void;
}

/**
 * Calendar: a month to pick a day from, moved through with the keys. Today is a ring, the pick is
 * ink, and days out of range are soft and cannot be picked.
 */
export function Calendar({
  value,
  min,
  max,
  today = todayIn(new Date()),
  month,
  locale = 'pt-BR',
  range,
  start,
  end,
  prevLabel = 'Mês anterior',
  nextLabel = 'Próximo mês',
  sprite,
  onPick,
}: CalendarProps): ReactElement {
  usePageBehavior('feitioDates', wireDates);
  const ref = useRef<HTMLDivElement>(null);
  useFeitioEvent<{ day: string }>(ref, 'feitio-date-pick', onPick && ((d) => onPick(d.day)));
  const shown = monthOf(month || (range ? start : value) || today);
  const view = calendarView({
    month: shown,
    today,
    locale,
    value: range ? undefined : value,
    min,
    max,
    start: range ? start : undefined,
    end: range ? end : undefined,
  });
  return (
    <div
      className="feitio-calendar"
      ref={ref}
      data-locale={locale}
      data-month={shown}
      data-today={today}
      data-min={min}
      data-max={max}
      data-value={range ? undefined : (value ?? '')}
      data-start={range ? (start ?? '') : undefined}
      data-end={range ? (end ?? '') : undefined}
    >
      <div className="head">
        <button type="button" className="prev" aria-label={prevLabel}>
          <Icon name="chevron-left" sprite={sprite} />
        </button>
        <span className="title" aria-live="polite">
          {view.title}
        </span>
        <button type="button" className="next" aria-label={nextLabel}>
          <Icon name="chevron-right" sprite={sprite} />
        </button>
      </div>
      <table aria-label={view.title}>
        <thead>
          <tr>
            {weekdayHeads(locale).map((d) => (
              <th key={d.long} scope="col" abbr={d.long}>
                {d.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {view.weeks.map((week) => (
            <tr key={week.days[0]?.day} hidden={week.hidden}>
              {week.days.map((cell) => (
                <td key={cell.day}>
                  <button
                    type="button"
                    data-day={cell.day}
                    tabIndex={cell.focusable ? 0 : -1}
                    aria-label={cell.label}
                    aria-pressed={cell.picked ? 'true' : 'false'}
                    aria-current={cell.today ? 'date' : undefined}
                    disabled={cell.disabled}
                    data-outside={cell.outside ? '' : undefined}
                    data-range={cell.range}
                  >
                    {cell.number}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
