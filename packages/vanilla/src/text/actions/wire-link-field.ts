import { escapeHtml } from '../calculations/rich-html.ts';
import { safeHref } from '../calculations/safe-href.ts';

/**
 * The editor's link field: open() shows it for the selection kept in `selection`; Enter or its button
 * makes the selected words a link (or writes the address as one, with nothing selected), Esc or its
 * other button closes it. Either way the caret goes back where it was. An address that is not safe
 * marks the field invalid and makes no link.
 */
export function wireLinkField(
  window: Window,
  editor: HTMLElement,
  restore: () => void,
  changed: () => void,
): { open: () => void } {
  const box = editor.querySelector<HTMLElement>('.link-field');
  const input = box?.querySelector<HTMLInputElement>('input');
  function close(): void {
    if (!box || !input) return;
    box.hidden = true;
    input.removeAttribute('aria-invalid');
    restore();
  }
  function apply(): void {
    if (!input) return;
    const href = safeHref(input.value);
    if (!href) {
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    close();
    const document = window.document;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      const html = escapeHtml(href);
      document.execCommand('insertHTML', false, `<a href="${html}">${html}</a>`);
    } else document.execCommand('createLink', false, href);
    changed();
  }
  box?.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-link]');
    if (button?.dataset.link === 'apply') apply();
    if (button?.dataset.link === 'cancel') close();
  });
  box?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      apply();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  });
  return {
    open(): void {
      if (!box || !input) return;
      box.hidden = false;
      input.value = '';
      input.focus();
    },
  };
}
