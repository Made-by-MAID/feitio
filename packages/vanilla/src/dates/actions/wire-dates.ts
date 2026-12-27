import { announce } from '../../forms/actions/announce.ts';
import { menuPosition } from '../../menu/calculations/menu-focus.ts';
import {
  addMonths,
  calendarMove,
  clampDay,
  type Day,
  maskDay,
  monthOf,
  outOfRange,
  parseTypedDay,
  todayIn,
} from '../calculations/days.ts';
import { renderCalendar } from './render-calendar.ts';
import { setDate } from './set-date.ts';

/** The day button that holds the Tab in a calendar. */
function focusable(calendar: HTMLElement): HTMLButtonElement | null {
  return calendar.querySelector<HTMLButtonElement>('button[data-day][tabindex="0"]');
}

/** The DateInput whose button opened this popover (a DateRangeInput's two share one). */
function openerOf(popover: HTMLElement): HTMLElement | null {
  const input = popover.ownerDocument.getElementById(popover.dataset.for ?? '');
  return input?.closest<HTMLElement>('.feitio-date-input') ?? null;
}

/**
 * Wires the DateInputs, Calendars and DateRangeInputs of a page by delegation, so ones added later
 * (a playground re-rendering, React mounting) work too.
 *
 * - Typing: the slashes come in as the digits do; a whole, real date inside the limits becomes the
 *   value at once; leaving the field with anything else marks it invalid.
 * - The calendar button opens the Calendar under the field, on the picked day (or today); Esc and a
 *   click outside close it and the focus goes back to the field.
 * - The Calendar: the arrows move a day or a week, Page Up and Page Down a month, Home and End the
 *   week; Enter or a click picks (feitio-date-pick, with the day); the two buttons turn the month.
 */
export function wireDates(window: Window, root: Document | HTMLElement): void {
  const document = window.document;

  function turn(calendar: HTMLElement, amount: number): void {
    const current = focusable(calendar)?.dataset.day ?? calendar.dataset.month ?? '';
    const month = addMonths(monthOf(calendar.dataset.month ?? current), amount);
    const day = clampDay(addMonths(current, amount), calendar.dataset.min, calendar.dataset.max);
    calendar.dataset.month = month;
    renderCalendar(calendar, monthOf(day) === month ? day : undefined);
  }

  function pick(calendar: HTMLElement, day: Day): void {
    if (outOfRange(day, calendar.dataset.min, calendar.dataset.max)) return;
    calendar.dataset.month = monthOf(day);
    if (calendar.dataset.start === undefined) calendar.dataset.value = day;
    renderCalendar(calendar, day);
    announce(calendar, 'feitio-date-pick', { day });
  }

  root.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    const calendar = target.closest<HTMLElement>('.feitio-calendar');
    if (calendar) {
      const day = target.closest<HTMLButtonElement>('button[data-day]');
      if (day && !day.disabled) pick(calendar, day.dataset.day ?? '');
      if (target.closest('.prev')) turn(calendar, -1);
      if (target.closest('.next')) turn(calendar, 1);
      return;
    }
    // The calendar button: the popover opens by itself (popovertarget); this tells it which field
    // it is for and draws that field's day.
    const opener = target.closest<HTMLButtonElement>('.feitio-date-input .pick');
    const field = opener?.closest<HTMLElement>('.feitio-date-input');
    const popover = opener
      ? document.getElementById(opener.getAttribute('popovertarget') ?? '')
      : null;
    const shown = popover?.querySelector<HTMLElement>('.feitio-calendar');
    if (!field || !popover || !shown) return;
    popover.dataset.for = field.querySelector('.box input')?.id ?? '';
    const range = field.closest<HTMLElement>('.feitio-date-range');
    const value = field.dataset.value ?? '';
    if (range) {
      const [from, to] = [...range.querySelectorAll<HTMLElement>('.feitio-date-input')];
      shown.dataset.start = from?.dataset.value ?? '';
      shown.dataset.end = to?.dataset.value ?? '';
    } else shown.dataset.value = value;
    shown.dataset.min = field.dataset.min ?? '';
    shown.dataset.max = field.dataset.max ?? '';
    const today = shown.dataset.today || todayIn(new Date());
    const day = value || clampDay(today, shown.dataset.min, shown.dataset.max);
    shown.dataset.month = monthOf(day);
    renderCalendar(shown, day);
  });

  root.addEventListener('keydown', (event) => {
    const key = (event as KeyboardEvent).key;
    const button = (event.target as HTMLElement).closest?.<HTMLButtonElement>('button[data-day]');
    const calendar = button?.closest<HTMLElement>('.feitio-calendar');
    if (!button || !calendar) return;
    const moved = calendarMove(key, button.dataset.day ?? '');
    if (!moved) return;
    event.preventDefault();
    const day = clampDay(moved, calendar.dataset.min, calendar.dataset.max);
    if (monthOf(day) !== calendar.dataset.month) calendar.dataset.month = monthOf(day);
    renderCalendar(calendar, day);
    calendar.querySelector<HTMLButtonElement>(`button[data-day="${day}"]`)?.focus();
  });

  // A pick in a DateInput's Calendar fills the field, closes the popover, and gives the field the focus.
  root.addEventListener('feitio-date-pick', (event) => {
    const popover = (event.target as HTMLElement).closest<HTMLElement>('.feitio-calendar-popover');
    const field = popover ? openerOf(popover) : null;
    if (!popover || !field) return;
    setDate(field, (event as CustomEvent<{ day: Day }>).detail.day, true);
    popover.hidePopover();
  });

  root.addEventListener('input', (event) => {
    const input = event.target as HTMLInputElement;
    const field = input.closest?.<HTMLElement>('.feitio-date-input');
    if (!field || !input.matches('.box input')) return;
    const masked = maskDay(input.value);
    if (masked !== input.value) {
      input.value = masked;
      input.setSelectionRange(masked.length, masked.length);
    }
    const day = parseTypedDay(masked);
    const fits = !!day && !outOfRange(day, field.dataset.min, field.dataset.max);
    setDate(field, fits && day ? day : '', false);
  });

  // Leaving the field: what is there and is not a date it takes is marked invalid (the page says why).
  root.addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement;
    const field = input.closest?.<HTMLElement>('.feitio-date-input');
    if (!field || !input.matches('.box input')) return;
    const wrong = input.value.trim() !== '' && !field.dataset.value;
    if (wrong) input.setAttribute('aria-invalid', 'true');
    else if (field.dataset.invalid === undefined && !input.closest('.feitio-date-range')) {
      input.removeAttribute('aria-invalid');
    }
  });

  // Opening: under the field, and the focus on the day; closing: the focus back on the field.
  root.addEventListener(
    'toggle',
    (event) => {
      const popover = event.target as HTMLElement;
      if (!popover.classList?.contains('feitio-calendar-popover')) return;
      const field = openerOf(popover);
      const open = (event as ToggleEvent).newState === 'open';
      for (const opener of document.querySelectorAll(`[popovertarget="${popover.id}"]`))
        opener.setAttribute(
          'aria-expanded',
          String(open && opener.closest('.feitio-date-input') === field),
        );
      const box = field?.querySelector<HTMLElement>('.box');
      if (!open) {
        // The browser hands the focus back to the calendar button; it belongs on the field.
        const active = document.activeElement;
        if (
          !active ||
          active === document.body ||
          popover.contains(active) ||
          active.closest('.feitio-date-input .pick')
        )
          field?.querySelector<HTMLInputElement>('.box input')?.focus();
        return;
      }
      if (box) {
        const place = menuPosition(
          box.getBoundingClientRect(),
          popover.getBoundingClientRect(),
          { width: window.innerWidth, height: window.innerHeight },
          8,
        );
        popover.style.left = `${place.left}px`;
        popover.style.top = `${place.top}px`;
      }
      const calendar = popover.querySelector<HTMLElement>('.feitio-calendar');
      if (calendar) focusable(calendar)?.focus({ preventScroll: true });
    },
    true,
  );
}
