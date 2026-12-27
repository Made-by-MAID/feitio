import { wireTabLists } from './actions/wire-tab-lists.ts';

export { tabEdges, tabScrollFor } from './calculations/tab-scroll.ts';

/** The TabLists of a page: the current tab scrolled into view on a phone, and the soft edges. */
export function tabLists(window: Window, root: ParentNode = window.document): void {
  wireTabLists(window, root);
}
