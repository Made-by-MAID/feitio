import { type TipEvent, type TipState, tipOpen, tipStep } from '../calculations/infotip-state.ts';
import { INFOTIP_LINGER, INFOTIP_REST } from '../data/infotip.ts';
import { showTip } from './show-tip.ts';

const wired = new WeakSet<HTMLElement>();

/** Says that an InfoTip opened, so the others on the page close: only one is open at a time. */
const OPENED = 'feitio-infotip-open';

/**
 * Wires every InfoTip under root (root itself included), each only once, by its rules (WCAG 1.4.13):
 * the pointer resting on the "i" opens it, the keyboard's focus at once, a tap toggles it; it stays
 * while the pointer is on the "i" or the bubble and a second after; Esc closes it without moving the
 * pointer or the focus; a press elsewhere closes it, and only one is open at a time.
 */
export function wireInfoTips(window: Window, root: ParentNode): void {
  const tips = [...root.querySelectorAll<HTMLElement>('.feitio-infotip')];
  if ((root as Element).matches?.('.feitio-infotip')) tips.unshift(root as HTMLElement);
  const doc = window.document;
  for (const tip of tips) {
    const mark = tip.querySelector<HTMLElement>(':scope > button');
    const bubble = mark && doc.getElementById(mark.getAttribute('aria-describedby') ?? '');
    if (!mark || !bubble || wired.has(tip)) continue;
    wired.add(tip);
    let state: TipState = 'closed';
    let clock: number | undefined;
    let pressing = false;
    let touch = false;

    function send(event: TipEvent): void {
      const step = tipStep(state, event);
      if (!step || !mark || !bubble) return;
      const was = tipOpen(state);
      state = step.state;
      window.clearTimeout(clock);
      clock = undefined;
      if (step.timer)
        clock = window.setTimeout(
          () => send(step.timer === 'rest' ? 'rested' : 'left'),
          step.timer === 'rest' ? INFOTIP_REST : INFOTIP_LINGER,
        );
      const open = tipOpen(state);
      if (open === was) return;
      showTip(window, mark, bubble, open);
      if (open)
        doc.dispatchEvent(
          new (window as Window & typeof globalThis).CustomEvent(OPENED, { detail: tip }),
        );
    }

    for (const part of [mark, bubble]) {
      part.addEventListener('pointerenter', (event) => {
        if ((event as PointerEvent).pointerType !== 'touch') send('enter');
      });
      part.addEventListener('pointerleave', (event) => {
        if ((event as PointerEvent).pointerType !== 'touch') send('leave');
      });
    }
    mark.addEventListener('pointerdown', (event) => {
      pressing = true;
      touch =
        (event as PointerEvent).pointerType === 'touch' ||
        (event as PointerEvent).pointerType === 'pen';
    });
    mark.addEventListener('focus', () => {
      // Only the keyboard's focus opens it at once: a click or a tap focuses the button too.
      if (!pressing) send('focus');
    });
    // A touch focuses the button after the finger lifts, before the click: the press lasts until the
    // click (or the focus leaving), so that focus is never taken for the keyboard's.
    mark.addEventListener('blur', () => {
      pressing = false;
      send('blur');
    });
    mark.addEventListener('click', (event) => {
      const keyboard = (event as MouseEvent).detail === 0;
      send(keyboard || touch ? 'tap' : 'press');
      pressing = false;
      touch = false;
    });
    doc.addEventListener('keydown', (event) => {
      if ((event as KeyboardEvent).key === 'Escape' && state !== 'closed') send('escape');
    });
    doc.addEventListener('pointerdown', (event) => {
      const target = event.target as Node;
      if (!tip.contains(target) && !bubble.contains(target)) send('outside');
    });
    // The bubble is in the top layer: when the page or a box scrolls, or the window changes, it
    // follows the "i".
    function follow(): void {
      if (mark && bubble && tipOpen(state)) showTip(window, mark, bubble, true);
    }
    window.addEventListener('scroll', follow, { capture: true, passive: true });
    window.addEventListener('resize', follow);
    doc.addEventListener(OPENED, (event) => {
      if ((event as CustomEvent).detail !== tip) send('other');
    });
  }
}
