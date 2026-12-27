import { nearEnd } from '../calculations/chat.ts';

/** What the feitio-chat-retry event says: which message to send again, and its element. */
export interface ChatRetryDetail {
  id: string;
  element: HTMLElement;
}

/** Threads already wired: an Astro script and a React hook may both see one. */
const wired = new WeakSet<HTMLElement>();

/**
 * Wires every ChatThread under root, each once. It opens at its last message. A new message keeps the
 * end in sight only for someone already there: someone reading above stays where they are, and the
 * "New messages" link appears; it takes them down (smoothly, unless motion is reduced) and goes away,
 * as it does when they scroll down themselves. A failed message's Send again sends feitio-chat-retry.
 */
export function wireThreads(window: Window, root: ParentNode): void {
  const self = (root as Element).matches?.('.feitio-chat-thread') ? [root as HTMLElement] : [];
  for (const thread of [...self, ...root.querySelectorAll<HTMLElement>('.feitio-chat-thread')]) {
    const log = thread.querySelector<HTMLElement>(':scope > .log');
    const list = log?.querySelector<HTMLElement>(':scope > .messages');
    if (!log || !list || wired.has(thread)) continue;
    wired.add(thread);
    const link = thread.querySelector<HTMLElement>(':scope > .new');
    let atEnd = true;
    function toEnd(smooth: boolean): void {
      if (!log) return;
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      log.scrollTo({ top: log.scrollHeight, behavior: smooth && !reduced ? 'smooth' : 'auto' });
    }
    log.addEventListener('scroll', () => {
      atEnd = nearEnd(log);
      if (atEnd && link) link.hidden = true;
    });
    const Observer = (window as Window & { MutationObserver: typeof MutationObserver })
      .MutationObserver;
    new Observer((records) => {
      const added = records.some((r) => r.target === list && r.addedNodes.length > 0);
      if (atEnd) toEnd(false);
      else if (added && link) link.hidden = false;
    }).observe(list, { childList: true, subtree: true, characterData: true });
    link?.addEventListener('click', (event) => {
      event.preventDefault();
      link.hidden = true;
      atEnd = true;
      toEnd(true);
      log.focus({ preventScroll: true });
    });
    thread.addEventListener('click', (event) => {
      const retry = (event.target as Element).closest<HTMLElement>('[data-retry]');
      const message = retry?.closest<HTMLElement>('.message');
      if (!retry || !message) return;
      const detail: ChatRetryDetail = { id: retry.dataset.retry ?? '', element: message };
      const Custom = (window as Window & { CustomEvent: typeof CustomEvent }).CustomEvent;
      retry.dispatchEvent(new Custom('feitio-chat-retry', { bubbles: true, detail }));
    });
    toEnd(false);
  }
}
