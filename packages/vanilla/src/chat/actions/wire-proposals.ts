/** What the feitio-proposal-decide event says: which card, what was decided, and why, if said. */
export interface ProposalDecideDetail {
  id: string;
  decision: 'accepted' | 'refused';
  reason?: string;
  element: HTMLElement;
}

/** Roots already listening: a page wired twice still sends each decision once. */
const wired = new WeakSet<ParentNode>();
/** Events already handled: a card inside a wired thread inside a wired page hears each one thrice. */
const handled = new WeakSet<Event>();

/** Whether this listener is the first to see the event (and from now on, the only one). */
function first(event: Event): boolean {
  if (handled.has(event)) return false;
  handled.add(event);
  return true;
}

function decide(
  window: Window,
  card: HTMLElement,
  decision: 'accepted' | 'refused',
  reason?: string,
): void {
  const detail: ProposalDecideDetail = {
    id: card.id,
    decision,
    ...(reason ? { reason } : {}),
    element: card,
  };
  const Custom = (window as Window & { CustomEvent: typeof CustomEvent }).CustomEvent;
  card.dispatchEvent(new Custom('feitio-proposal-decide', { bubbles: true, detail }));
}

/**
 * The ProposalCards under root, by delegation (a card a chat adds later works too): Accept sends
 * feitio-proposal-decide at once; Refuse too, or, on a card that asks for a reason, opens its one-line
 * field first (Esc closes it). Nothing asks "are you sure": the page turns the card into its record.
 */
export function wireProposals(window: Window, root: ParentNode): void {
  if (wired.has(root)) return;
  wired.add(root);
  root.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('.feitio-proposal [data-decide]');
    const card = button?.closest<HTMLElement>('.feitio-proposal');
    if (!button || !card || !first(event)) return;
    if (button.dataset.decide === 'accept') return decide(window, card, 'accepted');
    const form = card.querySelector<HTMLElement>('.reason');
    if (!form) return decide(window, card, 'refused');
    form.hidden = false;
    form.querySelector<HTMLInputElement>('input')?.focus();
  });
  root.addEventListener('submit', (event) => {
    const form = (event.target as Element).closest<HTMLElement>('.feitio-proposal .reason');
    const card = form?.closest<HTMLElement>('.feitio-proposal');
    if (!form || !card || !first(event)) return;
    event.preventDefault();
    const reason = form.querySelector<HTMLInputElement>('input')?.value.trim();
    decide(window, card, 'refused', reason);
  });
  root.addEventListener('keydown', (event) => {
    const key = (event as KeyboardEvent).key;
    const form = (event.target as Element).closest<HTMLElement>('.feitio-proposal .reason');
    if (key !== 'Escape' || !form || !first(event)) return;
    form.hidden = true;
    form.closest('.feitio-proposal')?.querySelector<HTMLElement>('[data-decide="refuse"]')?.focus();
  });
}
