/** How long the button says it copied, in milliseconds. */
const DONE_FOR = 2000;

const timers = new WeakMap<HTMLElement, number>();

/** The field an element is, when it is one (its text is its value). */
function fieldOf(element: HTMLElement | null): HTMLInputElement | HTMLTextAreaElement | undefined {
  return element?.tagName === 'INPUT' || element?.tagName === 'TEXTAREA'
    ? (element as HTMLInputElement)
    : undefined;
}

/** Selects the text of an element, for the person to copy it themselves. */
function selectText(window: Window, element: HTMLElement): void {
  const field = fieldOf(element);
  if (field) {
    field.focus();
    field.select();
    return;
  }
  const selection = window.getSelection();
  const range = window.document.createRange();
  range.selectNodeContents(element);
  selection?.removeAllRanges();
  selection?.addRange(range);
}

/**
 * A copy Button's click: copies its value (data-copy, or the text of the element named by
 * data-copy-from) and says "Copied" in its place for two seconds, heard too through the status next to
 * it. When the browser refuses the clipboard, it selects the text instead, so the person can copy it.
 */
export async function copyValue(window: Window, button: HTMLElement): Promise<void> {
  const document = window.document;
  const from = document.getElementById(button.dataset.copyFrom ?? '');
  const text = button.dataset.copy ?? fieldOf(from)?.value ?? from?.textContent ?? '';
  try {
    await window.navigator.clipboard.writeText(text);
  } catch {
    if (from) selectText(window, from);
    return;
  }
  const idle = button.querySelector<HTMLElement>('.idle');
  const done = button.querySelector<HTMLElement>('.done');
  const status = button.nextElementSibling?.matches('[data-copy-status]')
    ? (button.nextElementSibling as HTMLElement)
    : null;
  if (idle) idle.hidden = true;
  if (done) done.hidden = false;
  button.dataset.done = '';
  if (status) status.textContent = done?.textContent ?? '';
  window.clearTimeout(timers.get(button));
  timers.set(
    button,
    window.setTimeout(() => {
      if (idle) idle.hidden = false;
      if (done) done.hidden = true;
      delete button.dataset.done;
      if (status) status.textContent = '';
    }, DONE_FOR),
  );
}
