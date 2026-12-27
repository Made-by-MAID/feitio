/** The rows of a Tree in sight: every item not inside a closed folder, in order. */
export function rowsInSight(tree: HTMLElement): HTMLElement[] {
  return [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')].filter(
    (row) => !row.closest('[role="group"][hidden]'),
  );
}
