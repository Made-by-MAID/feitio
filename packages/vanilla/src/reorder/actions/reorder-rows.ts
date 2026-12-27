/** The items of a ReorderableChecklist or ReorderableTiles, in order (never the gap of a drag). */
export function reorderRows(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(':scope > ul > li[data-id]')];
}

/** An item's name, as its checkbox or tile says it. */
export function rowName(row: HTMLElement): string {
  return (row.querySelector('label, .name')?.textContent ?? '').trim();
}
