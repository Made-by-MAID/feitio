import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import type { ScheduleNavigateDetail } from '../data/schedule.ts';
import { schedules } from '../index.ts';

const markup = `<div class="feitio-schedule" data-view="weeks" data-date="2026-11-29" data-today="2026-12-28">
  <div class="tools"><div class="feitio-segmented" role="group" aria-label="Show"><button type="button" aria-pressed="true">Two weeks</button><button type="button" aria-pressed="false">Month</button></div>
  <div class="nav"><button type="button" data-go="earlier"><svg></svg>Earlier</button><strong class="range">…</strong><button type="button" data-go="later">Later</button><button type="button" data-go="today">Back to today</button></div></div>
  <div class="weeks"><button type="button" id="other">Other</button></div>
</div><button type="button" data-go="later" id="outside">Not a calendar</button>`;

function page(): { window: HappyWindow; sent: ScheduleNavigateDetail[] } {
  const window = new HappyWindow({ url: 'https://example.com/' });
  window.document.body.innerHTML = markup;
  schedules(window as unknown as Window);
  const sent: ScheduleNavigateDetail[] = [];
  window.document.addEventListener('feitio-schedule-navigate', (event) =>
    sent.push((event as unknown as CustomEvent<ScheduleNavigateDetail>).detail),
  );
  return { window, sent };
}

function click(window: HappyWindow, selector: string): void {
  window.document
    .querySelector(selector)
    ?.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
}

test('Earlier and Later ask for two weeks before or after', () => {
  const { window, sent } = page();
  click(window, '[data-go="earlier"] svg');
  click(window, '[data-go="later"]');
  expect(sent).toEqual([
    { view: 'weeks', date: '2026-11-15', go: 'earlier' },
    { view: 'weeks', date: '2026-12-13', go: 'later' },
  ]);
});

test('Back to today asks for the two weeks of today', () => {
  const { window, sent } = page();
  click(window, '[data-go="today"]');
  expect(sent).toEqual([{ view: 'weeks', date: '2026-12-27', go: 'today' }]);
});

test('the view switch asks for the month where the calendar is; the current view asks nothing', () => {
  const { window, sent } = page();
  click(window, '.feitio-segmented button:first-child');
  click(window, '.feitio-segmented button:last-child');
  expect(sent).toEqual([{ view: 'month', date: '2026-11-01', go: 'view' }]);
});

test('until the page draws the new view, the switch shows the view in sight', async () => {
  const { window } = page();
  const month = window.document.querySelector('.feitio-segmented button:last-child');
  month?.addEventListener('click', () => month.setAttribute('aria-pressed', 'true'));
  click(window, '.feitio-segmented button:last-child');
  await new Promise((resolve) => setTimeout(resolve, 5));
  expect(month?.getAttribute('aria-pressed')).toBe('false');
  expect(
    window.document.querySelector('.feitio-segmented button')?.getAttribute('aria-pressed'),
  ).toBe('true');
});

test('in the month, the steps are months', () => {
  const { window, sent } = page();
  const calendar = window.document.querySelector('.feitio-schedule') as unknown as HTMLElement;
  calendar.dataset.view = 'month';
  calendar.dataset.date = '2026-12-01';
  click(window, '[data-go="later"]');
  click(window, '.feitio-segmented button:first-child');
  expect(sent).toEqual([
    { view: 'month', date: '2027-01-01', go: 'later' },
    { view: 'weeks', date: '2026-12-27', go: 'view' },
  ]);
});

test('other clicks, and buttons outside a calendar, send nothing', () => {
  const { window, sent } = page();
  click(window, '#other');
  click(window, '#outside');
  expect(sent).toEqual([]);
});

test('the event bubbles and can be canceled', () => {
  const { window } = page();
  let event: Event | undefined;
  window.document.addEventListener('feitio-schedule-navigate', (e) => {
    e.preventDefault();
    event = e as unknown as Event;
  });
  click(window, '[data-go="later"]');
  expect(event?.bubbles).toBe(true);
  expect(event?.defaultPrevented).toBe(true);
});
