/**
 * Dispatches a Feitio event from an element, bubbling, with its detail: made by the element's own
 * window, so it works on any page handed in (a test's happy-dom window too).
 */
export function announce(element: Element, name: string, detail?: unknown): void {
  const view = (element.ownerDocument.defaultView ?? globalThis) as typeof globalThis;
  element.dispatchEvent(
    detail === undefined
      ? new view.Event(name, { bubbles: true })
      : new view.CustomEvent(name, { bubbles: true, detail }),
  );
}
