import { announce } from '../../forms/actions/announce.ts';
import { weekdayName } from '../calculations/calendar.ts';
import { type Day, formatDay } from '../calculations/days.ts';
import { checkRange } from './check-range.ts';

/**
 * Keeps a DateInput's value (YYYY-MM-DD, or empty): on the wrapper, in its hidden input when it has a
 * name, and its weekday said back. The text in the box changes only when `text` is true (a pick in
 * the Calendar); while typing, the text is the person's. Says so with a feitio-change event, and a
 * DateRangeInput around it checks its order and counts its days.
 */
export function setDate(field: HTMLElement, day: Day | '', text: boolean): void {
  const before = field.dataset.value ?? '';
  const input = field.querySelector<HTMLInputElement>('.box input');
  if (text && input) input.value = formatDay(day);
  field.dataset.value = day;
  const hidden = field.querySelector<HTMLInputElement>('input[type="hidden"]');
  if (hidden) hidden.value = day;
  const weekday = field.querySelector('.weekday');
  if (weekday) weekday.textContent = day ? weekdayName(day, field.dataset.locale ?? 'pt-BR') : '';
  if (day && input && field.dataset.invalid === undefined) input.removeAttribute('aria-invalid');
  const range = field.closest<HTMLElement>('.feitio-date-range');
  if (range) checkRange(range);
  if (before !== day) announce(field, 'feitio-change', { value: day });
}
