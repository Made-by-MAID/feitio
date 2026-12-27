import type { ToastHost } from '../data/toast.ts';
import { closeToast } from './close-toast.ts';
import { showToast } from './show-toast.ts';
import { startToastTimer } from './start-toast-timer.ts';

/** Toasts already wired, by any controller: an Astro script and a React hook may both see one. */
const wired = new WeakSet<HTMLElement>();

/**
 * Wires every toast under root (root itself too, when it is one), each only once: the close button
 * closes it. One already in sight in a stack (rendered by a framework as it arrives) arrives there;
 * one in sight outside a stack only starts its time.
 */
export function wireToasts(host: ToastHost, root: ParentNode): void {
  const own = 'matches' in root && (root as Element).matches('.feitio-toast');
  const toasts = [
    ...(own ? [root as HTMLElement] : []),
    ...root.querySelectorAll<HTMLElement>('.feitio-toast'),
  ];
  for (const toast of toasts) {
    if (wired.has(toast)) continue;
    wired.add(toast);
    toast.querySelector('.close')?.addEventListener('click', () => closeToast(host, toast));
    if (toast.hidden) continue;
    if (toast.parentElement?.closest('.feitio-toasts')) showToast(host, toast);
    else startToastTimer(host, toast);
  }
}
