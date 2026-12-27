import { tipPlace } from '../calculations/infotip-place.ts';
import { INFOTIP_MARGIN } from '../data/infotip.ts';

/**
 * Shows or hides an InfoTip's bubble. Shown, it goes into the top layer (a manual popover, so it is
 * never cut by a box) and is placed against the "i": below it, or above when there is no room, its
 * point under the "i". The point's height is the bubble's own CSS (--tip-gap).
 */
export function showTip(
  window: Window,
  mark: HTMLElement,
  bubble: HTMLElement,
  open: boolean,
): void {
  mark.toggleAttribute('data-open', open);
  // A browser without popovers (or a test's DOM) shows and hides it with hidden.
  const popover = typeof bubble.showPopover === 'function';
  const shown = popover ? bubble.matches(':popover-open') : !bubble.hidden;
  if (!open) {
    if (!shown) return;
    if (popover) bubble.hidePopover();
    else bubble.hidden = true;
    return;
  }
  if (!shown && popover) bubble.showPopover();
  else bubble.hidden = false;
  const gap = Number.parseFloat(window.getComputedStyle(bubble).getPropertyValue('--tip-gap')) || 6;
  const place = tipPlace(
    mark.getBoundingClientRect(),
    bubble.getBoundingClientRect(),
    {
      width: window.document.documentElement.clientWidth || window.innerWidth,
      height: window.innerHeight,
    },
    gap,
    INFOTIP_MARGIN,
  );
  bubble.style.left = `${place.left}px`;
  bubble.style.top = `${place.top}px`;
  bubble.style.setProperty('--tip-arrow', `${place.arrow}px`);
  bubble.dataset.side = place.below ? 'below' : 'above';
}
