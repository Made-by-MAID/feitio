import { expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { renderCalendar } from './render-calendar.ts';
import { setDate } from './set-date.ts';
import { wireDates } from './wire-dates.ts';

/** A Calendar's frame as the component renders it: the head and six empty weeks. */
function calendarHtml(data: string): string {
  const week = `<tr>${'<td><button type="button"></button></td>'.repeat(7)}</tr>`;
  return `<div class="feitio-calendar" data-locale="en" data-today="2026-12-13" ${data}><div class="head"><button type="button" class="prev"></button><span class="title"></span><button type="button" class="next"></button></div><table><tbody>${week.repeat(6)}</tbody></table></div>`;
}

function page(html: string): { window: Window; document: Document } {
  const window = new Window();
  window.document.body.innerHTML = html;
  // happy-dom has no popover API: opening and closing are the browser's, tested in the docs.
  for (const popover of window.document.querySelectorAll('[popover]'))
    Object.assign(popover, { showPopover() {}, hidePopover() {} });
  wireDates(window as unknown as globalThis.Window, window.document as unknown as Document);
  return { window, document: window.document as unknown as Document };
}

function day(document: Document, value: string): HTMLButtonElement {
  return document.querySelector(`button[data-day="${value}"]`) as HTMLButtonElement;
}

function key(target: Element, name: string): void {
  target.dispatchEvent(
    new (target.ownerDocument.defaultView as unknown as typeof globalThis).KeyboardEvent(
      'keydown',
      { key: name, bubbles: true, cancelable: true },
    ),
  );
}

test('a month is drawn in the same six weeks: title, labels, states, one tab stop', () => {
  const { document } = page(
    calendarHtml('data-month="2026-12-01" data-value="2026-12-18" data-min="2026-12-13"'),
  );
  const calendar = document.querySelector('.feitio-calendar') as HTMLElement;
  renderCalendar(calendar);
  expect(document.querySelector('.title')?.textContent).toBe('December 2026');
  expect(document.querySelector('table')?.getAttribute('aria-label')).toBe('December 2026');
  expect(day(document, '2026-12-18').getAttribute('aria-pressed')).toBe('true');
  expect(day(document, '2026-12-18').tabIndex).toBe(0);
  expect(day(document, '2026-12-13').getAttribute('aria-current')).toBe('date');
  expect(day(document, '2026-12-12').disabled).toBe(true);
  expect(day(document, '2026-11-29').dataset.outside).toBe('');
  expect(document.querySelectorAll('tbody tr')[5]?.hasAttribute('hidden')).toBe(true);
  // Today moves on: the old mark goes.
  calendar.dataset.today = '2026-12-14';
  renderCalendar(calendar);
  expect(day(document, '2026-12-13').hasAttribute('aria-current')).toBe(false);
});

test('a range: its ends and the days between, and nothing left from before', () => {
  const { document } = page(
    calendarHtml('data-month="2026-12-01" data-start="2026-12-18" data-end="2026-12-23"'),
  );
  const calendar = document.querySelector('.feitio-calendar') as HTMLElement;
  renderCalendar(calendar);
  expect(day(document, '2026-12-20').dataset.range).toBe('between');
  calendar.dataset.end = '2026-12-19';
  renderCalendar(calendar);
  expect(day(document, '2026-12-20').dataset.range).toBeUndefined();
});

test('the keys move the focus, across months, never past the limits; a click picks', () => {
  const { document } = page(
    calendarHtml('data-month="2026-12-01" data-value="2026-12-18" data-max="2027-01-10"'),
  );
  const calendar = document.querySelector('.feitio-calendar') as HTMLElement;
  renderCalendar(calendar);
  key(day(document, '2026-12-18'), 'ArrowRight');
  expect(day(document, '2026-12-19').tabIndex).toBe(0);
  expect(document.activeElement).toBe(day(document, '2026-12-19'));
  key(day(document, '2026-12-19'), 'PageDown');
  expect(calendar.dataset.month).toBe('2027-01-01');
  // The 19th of January is past the max: the focus stops on the 10th.
  expect(document.activeElement).toBe(day(document, '2027-01-10'));
  key(day(document, '2027-01-10'), 'Tab');
  expect(document.activeElement).toBe(day(document, '2027-01-10'));
  let picked = '';
  calendar.addEventListener('feitio-date-pick', (event) => {
    picked = (event as CustomEvent<{ day: string }>).detail.day;
  });
  day(document, '2027-01-05').click();
  expect(picked).toBe('2027-01-05');
  expect(calendar.dataset.value).toBe('2027-01-05');
  expect(day(document, '2027-01-05').getAttribute('aria-pressed')).toBe('true');
});

test('the month buttons turn the month and carry the focusable day along', () => {
  const { document } = page(calendarHtml('data-month="2026-12-01" data-value="2026-12-18"'));
  const calendar = document.querySelector('.feitio-calendar') as HTMLElement;
  renderCalendar(calendar);
  (document.querySelector('.next') as HTMLButtonElement).click();
  expect(document.querySelector('.title')?.textContent).toBe('January 2027');
  expect(day(document, '2027-01-18').tabIndex).toBe(0);
  (document.querySelector('.prev') as HTMLButtonElement).click();
  (document.querySelector('.prev') as HTMLButtonElement).click();
  expect(document.querySelector('.title')?.textContent).toBe('November 2026');
});

const fieldHtml = (attrs = '') =>
  `<div class="feitio-date-input" data-locale="en" data-min="2026-12-13" ${attrs}><span class="box"><input class="feitio-input" id="d"><button type="button" class="pick" popovertarget="d-calendar"></button></span><span class="weekday"></span><input type="hidden" name="d"><div class="feitio-calendar-popover" id="d-calendar" popover>${calendarHtml('data-month="2026-12-01"')}</div></div>`;

function type(input: HTMLInputElement, text: string): void {
  input.value = text;
  input.dispatchEvent(
    new (input.ownerDocument.defaultView as unknown as typeof globalThis).Event('input', {
      bubbles: true,
    }),
  );
}

function leave(input: HTMLInputElement): void {
  input.dispatchEvent(
    new (input.ownerDocument.defaultView as unknown as typeof globalThis).Event('change', {
      bubbles: true,
    }),
  );
}

test('typing: the slashes come in, a whole date in range is the value, the weekday is said', () => {
  const { document } = page(fieldHtml());
  const field = document.querySelector('.feitio-date-input') as HTMLElement;
  const input = document.querySelector('#d') as HTMLInputElement;
  const changes: string[] = [];
  field.addEventListener('feitio-change', (event) =>
    changes.push((event as CustomEvent<{ value: string }>).detail.value),
  );
  type(input, '1812');
  expect(input.value).toBe('18/12');
  expect(field.dataset.value).toBe('');
  type(input, '18122026');
  expect(input.value).toBe('18/12/2026');
  expect(field.dataset.value).toBe('2026-12-18');
  expect((document.querySelector('input[type="hidden"]') as HTMLInputElement).value).toBe(
    '2026-12-18',
  );
  expect(document.querySelector('.weekday')?.textContent).toBe('Friday');
  expect(changes).toEqual(['2026-12-18']);
  // Before the limit: no value, and leaving marks it invalid; a good date clears it.
  type(input, '01/12/2026');
  expect(field.dataset.value).toBe('');
  leave(input);
  expect(input.getAttribute('aria-invalid')).toBe('true');
  type(input, '20/12/2026');
  expect(input.hasAttribute('aria-invalid')).toBe(false);
  leave(input);
  expect(input.hasAttribute('aria-invalid')).toBe(false);
  type(input, '');
  leave(input);
  expect(input.hasAttribute('aria-invalid')).toBe(false);
  expect(changes).toEqual(['2026-12-18', '', '2026-12-20', '']);
});

test('a field invalid for the page’s own reason stays invalid', () => {
  const { document } = page(fieldHtml('data-invalid'));
  const input = document.querySelector('#d') as HTMLInputElement;
  input.setAttribute('aria-invalid', 'true');
  type(input, '20/12/2026');
  leave(input);
  expect(input.getAttribute('aria-invalid')).toBe('true');
});

test('the calendar button draws the field’s day; a pick fills the field and closes the popover', () => {
  const { document } = page(fieldHtml());
  const input = document.querySelector('#d') as HTMLInputElement;
  const popover = document.querySelector('.feitio-calendar-popover') as HTMLElement;
  const calendar = popover.querySelector('.feitio-calendar') as HTMLElement;
  type(input, '20/12/2026');
  (document.querySelector('.pick') as HTMLButtonElement).click();
  expect(popover.dataset.for).toBe('d');
  expect(calendar.dataset.value).toBe('2026-12-20');
  expect(calendar.dataset.min).toBe('2026-12-13');
  expect(day(document, '2026-12-20').getAttribute('aria-pressed')).toBe('true');
  popover.showPopover();
  day(document, '2026-12-24').click();
  expect(input.value).toBe('24/12/2026');
  expect(document.querySelector('.weekday')?.textContent).toBe('Thursday');
  // An empty field opens on today, within the limits.
  type(input, '');
  (document.querySelector('.pick') as HTMLButtonElement).click();
  expect(calendar.dataset.month).toBe('2026-12-01');
  expect(day(document, '2026-12-13').tabIndex).toBe(0);
});

const rangeHtml = `<div class="feitio-date-range" data-order-error="To ({to}) is before From ({from})." data-day-label="1 day" data-days-label="{n} days">
  <div class="feitio-date-input" data-locale="en"><span class="box"><input class="feitio-input" id="r-from"><button type="button" class="pick" popovertarget="r-calendar"></button></span></div>
  <div class="feitio-date-input" data-locale="en"><span class="box"><input class="feitio-input" id="r-to" aria-describedby="r-hint"><button type="button" class="pick" popovertarget="r-calendar"></button></span></div>
  <span class="days"></span><span class="order-error" id="r-order" hidden><span class="words"></span></span>
  <div class="feitio-calendar-popover" id="r-calendar" popover>${calendarHtml('data-month="2026-12-01" data-start="" data-end=""')}</div></div>`;

test('a range counts its days, and "To" before "From" is an error on "To"', () => {
  const { document } = page(rangeHtml);
  const from = document.querySelector('#r-from') as HTMLInputElement;
  const to = document.querySelector('#r-to') as HTMLInputElement;
  const range = document.querySelector('.feitio-date-range') as HTMLElement;
  const ranges: string[] = [];
  range.addEventListener('feitio-range-change', (event) => {
    const { from: a, to: b } = (event as CustomEvent<{ from: string; to: string }>).detail;
    ranges.push(`${a}..${b}`);
  });
  type(from, '18/12/2026');
  type(to, '23/12/2026');
  expect(document.querySelector('.days')?.textContent).toBe('6 days');
  type(to, '18/12/2026');
  expect(document.querySelector('.days')?.textContent).toBe('1 day');
  type(to, '10/12/2026');
  const error = document.querySelector('.order-error') as HTMLElement;
  expect(error.hidden).toBe(false);
  expect(error.textContent).toBe('To (10/12/2026) is before From (18/12/2026).');
  expect(to.getAttribute('aria-invalid')).toBe('true');
  expect(to.getAttribute('aria-describedby')).toBe('r-hint r-order');
  expect(document.querySelector('.days')?.textContent).toBe('');
  type(to, '20/12/2026');
  expect(error.hidden).toBe(true);
  expect(to.hasAttribute('aria-invalid')).toBe(false);
  expect(to.getAttribute('aria-describedby')).toBe('r-hint');
  expect(ranges.at(-1)).toBe('2026-12-18..2026-12-20');
  // The shared calendar opens with both ends, from either field.
  (document.querySelectorAll('.pick')[1] as HTMLButtonElement).click();
  const calendar = document.querySelector('.feitio-calendar') as HTMLElement;
  expect(calendar.dataset.start).toBe('2026-12-18');
  expect(calendar.dataset.end).toBe('2026-12-20');
  expect(day(document, '2026-12-19').dataset.range).toBe('between');
  // A pick in range mode sets the field that opened it, not a value of the calendar.
  (document.querySelector('#r-calendar') as HTMLElement).showPopover();
  day(document, '2026-12-22').click();
  expect(to.value).toBe('22/12/2026');
  expect(calendar.dataset.value).toBeUndefined();
});

test('a lone DateInput outside a range: setDate with the text fills the box', () => {
  const { document } = page(fieldHtml());
  const field = document.querySelector('.feitio-date-input') as HTMLElement;
  setDate(field, '2026-12-25', true);
  expect((document.querySelector('#d') as HTMLInputElement).value).toBe('25/12/2026');
  setDate(field, '', true);
  expect((document.querySelector('#d') as HTMLInputElement).value).toBe('');
  expect(document.querySelector('.weekday')?.textContent).toBe('');
});
