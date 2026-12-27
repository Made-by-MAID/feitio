import { toastsOverflow } from '../calculations/toast-stack.ts';
import { TOASTS_IN_SIGHT, type ToastHost } from '../data/toast.ts';
import { closeToast } from './close-toast.ts';
import { startToastTimer } from './start-toast-timer.ts';

/**
 * Brings a toast in: hidden, it arrives as paper being placed. In its stack (ToastStack) it goes on
 * top of the others, which slide down, and past three in sight the oldest leaves. Its time starts.
 */
export function showToast(host: ToastHost, toast: HTMLElement): void {
  if (toast.classList.contains('leaving')) {
    toast.classList.remove('leaving');
  }
  if (toast.hidden) {
    toast.hidden = false;
    toast.classList.remove('feitio-place');
    void toast.offsetWidth;
    toast.classList.add('feitio-place');
  }
  host.last.value += 1;
  host.arrivals.set(toast, host.last.value);
  // Newest on top, without moving the element (a framework may own it): the stack is a flex column.
  toast.style.setProperty('order', String(-host.last.value));
  toast.style.setProperty('--toast-p', '0');
  const stack = toast.parentElement?.closest('.feitio-toasts');
  if (stack) {
    const inSight = [...stack.querySelectorAll<HTMLElement>(':scope > .feitio-toast')].filter(
      (other) => !other.hidden && !other.classList.contains('leaving'),
    );
    const leaving = new Set(
      toastsOverflow(
        inSight.map((other) => host.arrivals.get(other) ?? 0),
        TOASTS_IN_SIGHT,
      ),
    );
    for (const other of inSight)
      if (leaving.has(host.arrivals.get(other) ?? 0)) closeToast(host, other);
  }
  startToastTimer(host, toast);
}
