import { calendarView } from '../calculations/calendar.ts';
import { type Day, todayIn } from '../calculations/days.ts';

/**
 * Draws a Calendar's month again from its data attributes (the month, today, the pick, the limits, a
 * range), with `focus` as the day that takes the Tab. The HTML is the one the component rendered:
 * this only changes the words, the numbers and the states of the same six weeks.
 */
export function renderCalendar(calendar: HTMLElement, focus?: Day): void {
  const data = calendar.dataset;
  const view = calendarView({
    month: data.month ?? todayIn(new Date()),
    today: data.today || todayIn(new Date()),
    locale: data.locale ?? 'pt-BR',
    value: data.value || undefined,
    min: data.min || undefined,
    max: data.max || undefined,
    start: data.start || undefined,
    end: data.end || undefined,
    focus,
  });
  const title = calendar.querySelector('.title');
  if (title) title.textContent = view.title;
  calendar.querySelector('table')?.setAttribute('aria-label', view.title);
  const rows = [...calendar.querySelectorAll<HTMLTableRowElement>('tbody tr')];
  view.weeks.forEach((week, w) => {
    const row = rows[w];
    if (!row) return;
    row.hidden = week.hidden;
    const buttons = [...row.querySelectorAll<HTMLButtonElement>('button')];
    week.days.forEach((cell, d) => {
      const button = buttons[d];
      if (!button) return;
      button.dataset.day = cell.day;
      button.textContent = cell.number;
      button.setAttribute('aria-label', cell.label);
      button.setAttribute('aria-pressed', String(cell.picked));
      button.tabIndex = cell.focusable ? 0 : -1;
      button.disabled = cell.disabled;
      if (cell.today) button.setAttribute('aria-current', 'date');
      else button.removeAttribute('aria-current');
      if (cell.outside) button.dataset.outside = '';
      else delete button.dataset.outside;
      if (cell.range) button.dataset.range = cell.range;
      else delete button.dataset.range;
    });
  });
}
