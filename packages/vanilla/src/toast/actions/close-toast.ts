import { TOAST_LEAVE_FALLBACK_MS, type ToastHost } from '../data/toast.ts';

/**
 * Closes a toast: it fades and its space slides shut, the ones below slide up, then it is hidden and
 * says so with feitio-toast-close (React's onClose listens to it). Stops its clock.
 */
export function closeToast(host: ToastHost, toast: HTMLElement): void {
  if (toast.hidden || toast.classList.contains('leaving')) return;
  host.clocks.get(toast)?.();
  host.clocks.delete(toast);
  host.arrivals.delete(toast);
  toast.classList.add('leaving');
  function done(): void {
    if (toast.hidden) return;
    toast.hidden = true;
    toast.classList.remove('leaving');
    toast.dispatchEvent(
      new (host.window as Window & typeof globalThis).CustomEvent('feitio-toast-close', {
        bubbles: true,
      }),
    );
  }
  toast.addEventListener('animationend', done, { once: true });
  host.window.setTimeout(done, TOAST_LEAVE_FALLBACK_MS);
}
