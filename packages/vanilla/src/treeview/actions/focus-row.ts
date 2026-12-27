/**
 * Gives a row of a Tree the focus and the one Tab stop: every other row leaves the Tab order, so Tab
 * goes in and out of the tree in one step and comes back to where it was.
 */
export function focusRow(tree: HTMLElement, row: HTMLElement): void {
  for (const other of tree.querySelectorAll<HTMLElement>('[role="treeitem"]'))
    other.tabIndex = other === row ? 0 : -1;
  if (row.ownerDocument.activeElement !== row) row.focus();
}
