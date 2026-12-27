import { toasts } from '@feitio/vanilla/toast/source';
import { useCallback } from 'react';

/** What the page's Toast controller does. */
export interface ToastApi {
  show: (toast: HTMLElement) => void;
  close: (toast: HTMLElement) => void;
  wire: (root: ParentNode) => void;
}
type Page = Window & { feitioToast?: ToastApi };

/**
 * The page's Toast controller, the same one the Astro Toast creates (window.feitioToast); made here
 * first, it wires the toasts already on the page, as the Astro script would.
 */
export function toastApi(window: Window): ToastApi {
  const page = window as Page;
  page.feitioToast ??= toasts(window);
  return page.feitioToast;
}

/** Show and close a Toast from code: show(element) brings a hidden toast into its stack, on top. */
export function useToasts(): {
  show: (toast: HTMLElement) => void;
  close: (toast: HTMLElement) => void;
} {
  const show = useCallback((toast: HTMLElement) => toastApi(window).show(toast), []);
  const close = useCallback((toast: HTMLElement) => toastApi(window).close(toast), []);
  return { show, close };
}
