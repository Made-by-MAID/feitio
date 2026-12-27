import { canSend, draftKey, sendKey } from '../calculations/chat.ts';
import { keepDraft } from './keep-draft.ts';
import { pageStorage } from './page-storage.ts';
import { readDraft } from './read-draft.ts';

/**
 * What the feitio-chat-send event says: the text, and what to call when it is settled: done() once
 * the other side has it (the field empties), fail() when it could not go (the text stays).
 */
export interface ChatSendDetail {
  text: string;
  done: () => void;
  fail: () => void;
}

/** Composers already wired: an Astro script and a React hook may both see one. */
const wired = new WeakSet<HTMLElement>();

/**
 * Wires every ChatComposer under root, each once. Send is the orange action only while there is
 * something to send, and disabled (not hidden) when there is not. Enter sends and Shift+Enter breaks
 * the line. Sending keeps the text, read-only, with "Sending…" in place of the hint, until the page
 * calls done() or fail() from the feitio-chat-send event. An unsent text is kept in the page's
 * storage and comes back after a reload.
 */
export function wireComposers(window: Window, root: ParentNode): void {
  const storage = pageStorage(window);
  const self = (root as Element).matches?.('.feitio-chat-composer') ? [root as HTMLElement] : [];
  for (const form of [...self, ...root.querySelectorAll<HTMLElement>('.feitio-chat-composer')]) {
    const field = form.querySelector<HTMLTextAreaElement>('textarea');
    const send = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (!field || !send || wired.has(form)) continue;
    wired.add(form);
    const hint = form.querySelector<HTMLElement>('.hint');
    const idleHint = hint?.textContent ?? '';
    const key = draftKey(form.dataset.draft || form.id);
    if (!field.value) field.value = readDraft(storage, key);
    function update(): void {
      if (!field || !send) return;
      const ready = canSend(field.value);
      send.disabled = !ready;
      if (ready) send.dataset.variant = 'primary';
      else delete send.dataset.variant;
    }
    function idle(): void {
      if (!field || !send) return;
      delete form.dataset.state;
      field.readOnly = false;
      send.removeAttribute('aria-busy');
      send.removeAttribute('aria-disabled');
      if (hint) hint.textContent = idleHint;
      update();
    }
    function submit(): void {
      if (!field || !send || form.dataset.state === 'sending' || !canSend(field.value)) return;
      form.dataset.state = 'sending';
      field.readOnly = true;
      send.setAttribute('aria-busy', 'true');
      send.setAttribute('aria-disabled', 'true');
      if (hint) hint.textContent = form.dataset.sendingLabel ?? 'Enviando…';
      let settled = false;
      const detail: ChatSendDetail = {
        text: field.value,
        done(): void {
          if (settled || !field) return;
          settled = true;
          field.value = '';
          keepDraft(storage, key, '');
          idle();
        },
        fail(): void {
          if (settled) return;
          settled = true;
          idle();
        },
      };
      const Custom = (window as Window & { CustomEvent: typeof CustomEvent }).CustomEvent;
      form.dispatchEvent(new Custom('feitio-chat-send', { bubbles: true, detail }));
    }
    field.addEventListener('input', () => {
      keepDraft(storage, key, field.value);
      update();
    });
    field.addEventListener('keydown', (event) => {
      if (!sendKey(event)) return;
      event.preventDefault();
      submit();
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submit();
    });
    update();
  }
}
