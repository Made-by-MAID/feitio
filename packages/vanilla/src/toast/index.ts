import { closeToast } from './actions/close-toast.ts';
import { showToast } from './actions/show-toast.ts';
import { wireToasts } from './actions/wire-toasts.ts';
import type { ToastHost } from './data/toast.ts';

export { toastClosesByItself, toastsOverflow } from './calculations/toast-stack.ts';
export { TOAST_TIMEOUT_MS, TOASTS_IN_SIGHT } from './data/toast.ts';

/**
 * The Toasts of a page: wires every toast in it and hands back show and close, and wire, for a toast
 * added later (a React component mounting). show(element) brings a hidden toast into its stack.
 */
export function toasts(
  window: Window,
  root: ParentNode = window.document,
): {
  show: (toast: HTMLElement) => void;
  close: (toast: HTMLElement) => void;
  wire: (root: ParentNode) => void;
} {
  const host: ToastHost = {
    window,
    clocks: new WeakMap(),
    arrivals: new WeakMap(),
    last: { value: 0 },
  };
  wireToasts(host, root);
  return {
    show: (toast) => showToast(host, toast),
    close: (toast) => closeToast(host, toast),
    wire: (more) => wireToasts(host, more),
  };
}
