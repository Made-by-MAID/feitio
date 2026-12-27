import { navigate, switchView } from '../calculations/schedule-dates.ts';
import type { ScheduleGo, ScheduleNavigateDetail, ScheduleView } from '../data/schedule.ts';

const VIEWS: ScheduleView[] = ['weeks', 'month'];

function showView(calendar: HTMLElement): void {
  const index = VIEWS.indexOf((calendar.dataset.view ?? 'weeks') as ScheduleView);
  const options = calendar.querySelectorAll('.feitio-segmented button');
  options.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index));
  });
}

/**
 * The ScheduleCalendars inside root: Earlier, Later, Back to today and the view switch send
 * feitio-schedule-navigate (it bubbles and can be canceled) from the calendar, with the view and the
 * anchor to draw. The page draws the new range; the calendar never writes its own days. Until it
 * does, the switch keeps showing the view in sight (the form controls' own click would flip it).
 */
export function wireSchedules(window: Window, root: ParentNode): void {
  root.addEventListener('click', (event) => {
    const target = event.target as Element;
    const calendar = target.closest<HTMLElement>('.feitio-schedule');
    if (!calendar) return;
    const view = (calendar.dataset.view ?? 'weeks') as ScheduleView;
    const anchor = calendar.dataset.date ?? '';
    const today = calendar.dataset.today ?? '';
    let detail: ScheduleNavigateDetail | undefined;
    const step = target.closest<HTMLElement>('[data-go]');
    const option = target.closest<HTMLButtonElement>('.feitio-segmented button');
    if (step) {
      const go = step.dataset.go as ScheduleGo;
      detail = { view, date: navigate(view, anchor, today, go), go };
    } else if (option) {
      const index = [...(option.parentElement?.children ?? [])].indexOf(option);
      const next = VIEWS[index] ?? view;
      if (next === view) return;
      detail = { view: next, date: switchView(view, anchor, today, next), go: 'view' };
    }
    if (!detail) return;
    calendar.dispatchEvent(
      new (window as Window & typeof globalThis).CustomEvent('feitio-schedule-navigate', {
        bubbles: true,
        cancelable: true,
        detail,
      }),
    );
    if (option) window.setTimeout(() => showView(calendar), 0);
  });
}
