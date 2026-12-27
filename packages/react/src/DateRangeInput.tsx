import {
  daysInRange,
  daysWords,
  fillWords,
  formatDay,
  todayIn,
} from '@feitio/vanilla/dates/source';
import { type ReactElement, useRef } from 'react';
import { useFeitioEvent } from './actions/use-feitio-event.ts';
import { Calendar } from './Calendar.tsx';
import { DateInput } from './DateInput.tsx';
import { Icon } from './Icon.tsx';

export interface DateRangeInputProps {
  id: string;
  fromLabel?: string;
  toLabel?: string;
  /** The hidden inputs' names, for a form. */
  fromName?: string;
  toName?: string;
  from?: string;
  to?: string;
  min?: string;
  max?: string;
  /** A hint for both, under the labels: the limits, said before any error. */
  hint?: string;
  today?: string;
  locale?: string;
  /** The error when "To" comes before "From", with {from} and {to}. */
  orderError?: string;
  /** How many days: one ("1 dia") and more ("{n} dias"). */
  dayLabel?: string;
  daysLabel?: string;
  placeholder?: string;
  pickLabel?: string;
  calendarLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  disabled?: boolean;
  sprite?: string;
  /** Either end changed: both, YYYY-MM-DD or empty. */
  onChange?: (range: { from: string; to: string }) => void;
}

/**
 * DateRangeInput: from a day to another, as two DateInputs sharing one Calendar. It says how many
 * days the range has; "To" before "From" is an error on "To", with both dates in its words.
 */
export function DateRangeInput({
  id,
  fromLabel = 'De',
  toLabel = 'Até',
  fromName,
  toName,
  from,
  to,
  min,
  max,
  hint,
  today = todayIn(new Date()),
  locale = 'pt-BR',
  orderError = 'A data final ({to}) vem antes da inicial ({from}).',
  dayLabel = '1 dia',
  daysLabel = '{n} dias',
  placeholder,
  pickLabel,
  calendarLabel,
  prevLabel,
  nextLabel,
  disabled,
  sprite,
  onChange,
}: DateRangeInputProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useFeitioEvent<{ from: string; to: string }>(ref, 'feitio-range-change', onChange);
  const start = formatDay(from) ? (from ?? '') : '';
  const end = formatDay(to) ? (to ?? '') : '';
  const backwards = !!start && !!end && end < start;
  const days =
    start && end && !backwards ? daysWords(daysInRange(start, end), dayLabel, daysLabel) : '';
  const errorId = `${id}-order`;
  const hintId = hint ? `${id}-hint` : undefined;
  const shared = {
    min,
    max,
    today,
    locale,
    placeholder,
    pickLabel,
    disabled,
    sprite,
    weekday: false,
    calendarId: `${id}-calendar`,
  };
  return (
    <div
      className="feitio-date-range"
      id={id}
      ref={ref}
      data-order-error={orderError}
      data-day-label={dayLabel}
      data-days-label={daysLabel}
      data-from={start}
      data-to={end}
    >
      {hint && (
        <span className="feitio-hint" id={hintId}>
          {hint}
        </span>
      )}
      <div className="feitio-field">
        <label className="feitio-label" htmlFor={`${id}-from`}>
          {fromLabel}
        </label>
        <DateInput
          id={`${id}-from`}
          name={fromName}
          value={start || undefined}
          describedBy={hintId}
          {...shared}
        />
      </div>
      <div className="feitio-field">
        <label className="feitio-label" htmlFor={`${id}-to`}>
          {toLabel}
        </label>
        <DateInput
          id={`${id}-to`}
          name={toName}
          value={end || undefined}
          describedBy={[hintId, backwards && errorId].filter(Boolean).join(' ') || undefined}
          invalid={backwards}
          {...shared}
        />
      </div>
      <span className="days" aria-live="polite">
        {days}
      </span>
      <span className="feitio-error-message order-error" id={errorId} hidden={!backwards}>
        <Icon name="close" sprite={sprite} />
        <span className="words">
          {backwards ? fillWords(orderError, { from: formatDay(start), to: formatDay(end) }) : ''}
        </span>
      </span>
      <div
        className="feitio-calendar-popover"
        id={`${id}-calendar`}
        popover=""
        role="dialog"
        aria-label={calendarLabel ?? 'Calendário'}
      >
        <Calendar
          range
          start={start || undefined}
          end={end || undefined}
          min={min}
          max={max}
          today={today}
          locale={locale}
          prevLabel={prevLabel}
          nextLabel={nextLabel}
          sprite={sprite}
        />
      </div>
    </div>
  );
}
