import { announce } from '../../forms/actions/announce.ts';
import { daysInRange, formatDay } from '../calculations/days.ts';
import { daysWords, fillWords } from '../calculations/words.ts';

/**
 * A DateRangeInput after any change: "To" before "From" is an error on "To", with both dates in its
 * words; otherwise it says how many days the range has, both ends counted.
 */
export function checkRange(range: HTMLElement): void {
  const [from, to] = [...range.querySelectorAll<HTMLElement>('.feitio-date-input')];
  if (!from || !to) return;
  const start = from.dataset.value ?? '';
  const end = to.dataset.value ?? '';
  const backwards = !!start && !!end && end < start;
  const toInput = to.querySelector<HTMLInputElement>('.box input');
  const error = range.querySelector<HTMLElement>('.order-error');
  if (error) {
    error.hidden = !backwards;
    const words = error.querySelector('.words');
    if (words)
      words.textContent = backwards
        ? fillWords(range.dataset.orderError ?? '', { from: formatDay(start), to: formatDay(end) })
        : '';
  }
  if (toInput && error) {
    const described = (toInput.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .filter((id) => id && id !== error.id);
    if (backwards) described.push(error.id);
    if (described.length) toInput.setAttribute('aria-describedby', described.join(' '));
    else toInput.removeAttribute('aria-describedby');
    if (backwards) toInput.setAttribute('aria-invalid', 'true');
    else if (toInput.value === formatDay(end)) {
      toInput.removeAttribute('aria-invalid');
      delete to.dataset.invalid;
    }
  }
  const days = range.querySelector('.days');
  if (days)
    days.textContent =
      start && end && !backwards
        ? daysWords(
            daysInRange(start, end),
            range.dataset.dayLabel ?? '1 dia',
            range.dataset.daysLabel ?? '{n} dias',
          )
        : '';
  range.dataset.from = start;
  range.dataset.to = end;
  announce(range, 'feitio-range-change', { from: start, to: end });
}
