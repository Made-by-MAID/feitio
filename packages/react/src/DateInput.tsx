import { formatDay, outOfRange, todayIn, weekdayName } from '@feitio/vanilla/dates/source';
import { type ReactElement, useRef } from 'react';
import { useFeitioEvent } from './actions/use-feitio-event.ts';
import { usePageBehavior } from './actions/use-page-behavior.ts';
import { wireDates } from './actions/wire.ts';
import { Calendar } from './Calendar.tsx';
import { Icon } from './Icon.tsx';

export interface DateInputProps {
  id: string;
  /** The name of the hidden input that carries the value, YYYY-MM-DD, in a form. */
  name?: string;
  /** The date it starts with, YYYY-MM-DD. */
  value?: string;
  /** The first and the last day it takes. */
  min?: string;
  max?: string;
  /** Today, YYYY-MM-DD; by default today in São Paulo. */
  today?: string;
  /** The language of the weekday and the Calendar: "pt-BR" by default. */
  locale?: string;
  placeholder?: string;
  /** What the calendar button says to a screen reader. */
  pickLabel?: string;
  /** The Calendar's name, as a dialog. */
  calendarLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
  required?: boolean;
  /** Says the weekday beside the box (true by default). */
  weekday?: boolean;
  /** The id of a Calendar popover it shares (a DateRangeInput's); without it, it has its own. */
  calendarId?: string;
  sprite?: string;
  /** The value changed: YYYY-MM-DD, or empty while what is typed is not a date it takes. */
  onChange?: (value: string) => void;
}

/**
 * DateInput: one date, typed as dd/mm/yyyy or picked in the Calendar under it; the value kept is
 * YYYY-MM-DD, and the weekday is said back beside the box.
 */
export function DateInput({
  id,
  name,
  value,
  min,
  max,
  today = todayIn(new Date()),
  locale = 'pt-BR',
  placeholder = 'dd/mm/aaaa',
  pickLabel = 'Escolher no calendário',
  calendarLabel = 'Calendário',
  prevLabel,
  nextLabel,
  invalid,
  describedBy,
  disabled,
  required,
  weekday = true,
  calendarId,
  sprite,
  onChange,
}: DateInputProps): ReactElement {
  usePageBehavior('feitioDates', wireDates);
  const ref = useRef<HTMLDivElement>(null);
  useFeitioEvent<{ value: string }>(ref, 'feitio-change', onChange && ((d) => onChange(d.value)));
  const popover = calendarId ?? `${id}-calendar`;
  const text = formatDay(value);
  // A date out of its limits shows as typed, but is no value (and says no weekday).
  const day = text && value && !outOfRange(value, min, max) ? value : '';
  return (
    <div
      className="feitio-date-input"
      ref={ref}
      data-locale={locale}
      data-min={min}
      data-max={max}
      data-value={day}
      data-invalid={invalid ? '' : undefined}
    >
      <span className="box">
        <input
          className="feitio-input"
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={10}
          placeholder={placeholder}
          defaultValue={text}
          aria-invalid={invalid ? 'true' : undefined}
          aria-describedby={describedBy}
          disabled={disabled}
          required={required}
        />
        <button
          type="button"
          className="pick"
          popoverTarget={popover}
          aria-label={pickLabel}
          aria-haspopup="dialog"
          aria-expanded="false"
          disabled={disabled}
        >
          <Icon name="calendar" sprite={sprite} />
        </button>
      </span>
      {weekday && (
        <span className="weekday" aria-live="polite">
          {day ? weekdayName(day, locale) : ''}
        </span>
      )}
      {name && <input type="hidden" name={name} defaultValue={day} />}
      {!calendarId && (
        <div
          className="feitio-calendar-popover"
          id={popover}
          popover=""
          role="dialog"
          aria-label={calendarLabel}
        >
          <Calendar
            value={day || undefined}
            min={min}
            max={max}
            today={today}
            locale={locale}
            prevLabel={prevLabel}
            nextLabel={nextLabel}
            sprite={sprite}
          />
        </div>
      )}
    </div>
  );
}
