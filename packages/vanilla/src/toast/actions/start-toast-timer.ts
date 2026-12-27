import {
  countFrame,
  noticeProgress,
  noticeStatus,
} from '../../notice/calculations/notice-timer.ts';
import { toastClosesByItself } from '../calculations/toast-stack.ts';
import type { ToastHost } from '../data/toast.ts';
import { closeToast } from './close-toast.ts';

/**
 * Starts a timed toast's clock, frame by frame in JavaScript (so it still runs with reduced motion).
 * It stops while the pointer or the focus is on the toast; --toast-p carries how far it has run, for
 * the thin bar that shows how long is left.
 */
export function startToastTimer(host: ToastHost, toast: HTMLElement): void {
  host.clocks.get(toast)?.();
  host.clocks.delete(toast);
  const total = Number(toast.dataset.timeout);
  if (!toastClosesByItself(noticeStatus(toast.dataset.status), total)) return;
  const { window } = host;
  let used = 0;
  let last = window.performance.now();
  let paused = toast.matches(':hover, :focus-within');
  let frame = 0;
  function pause(): void {
    paused = true;
  }
  function resume(): void {
    window.setTimeout(() => {
      if (toast.matches(':hover, :focus-within')) return;
      paused = false;
      last = window.performance.now();
    });
  }
  const listeners: [string, () => void][] = [
    ['mouseenter', pause],
    ['focusin', pause],
    ['mouseleave', resume],
    ['focusout', resume],
  ];
  for (const [event, listener] of listeners) toast.addEventListener(event, listener);
  function tick(now: number): void {
    used = countFrame(used, now - last, paused);
    last = now;
    const progress = noticeProgress(used, total);
    toast.style.setProperty('--toast-p', progress.toFixed(4));
    if (progress >= 1) closeToast(host, toast);
    else frame = window.requestAnimationFrame(tick);
  }
  host.clocks.set(toast, () => {
    window.cancelAnimationFrame(frame);
    for (const [event, listener] of listeners) toast.removeEventListener(event, listener);
  });
  frame = window.requestAnimationFrame(tick);
}
