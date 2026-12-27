import { copyValue } from './copy-value.ts';

/** Wires the copy Buttons of a page by delegation: each click copies its value. */
export function wireCopy(window: Window, root: Document | HTMLElement): void {
  root.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest?.<HTMLElement>(
      '.feitio-button[data-copy], .feitio-button[data-copy-from]',
    );
    if (button && !(button as HTMLButtonElement).disabled) void copyValue(window, button);
  });
}
