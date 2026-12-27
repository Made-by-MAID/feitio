import { wireCopy } from './actions/wire-copy.ts';

/** The copy Buttons of a page: copy, say "Copied" for two seconds, or select the text instead. */
export function copies(window: Window, root: Document | HTMLElement = window.document): void {
  wireCopy(window, root);
}
