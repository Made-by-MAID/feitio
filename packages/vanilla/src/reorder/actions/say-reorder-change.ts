import { reorderRows } from './reorder-rows.ts';

/** What a ReorderableChecklist or ReorderableTiles says after any change (feitio-reorder-change). */
export interface ReorderChangeDetail {
  /** Every item's id, in the new order. */
  order: string[];
  /** The ids of the items that show (checked, or tiles not hidden), in order. */
  shown: string[];
}

/** Tells the page the order and what shows now, for it to keep (Save) or undo. */
export function sayReorderChange(window: Window, root: HTMLElement): void {
  const rows = reorderRows(root);
  const detail: ReorderChangeDetail = {
    order: rows.map((r) => r.dataset.id ?? ''),
    shown: rows.filter(shows).map((r) => r.dataset.id ?? ''),
  };
  root.dispatchEvent(
    new (window as Window & typeof globalThis).CustomEvent('feitio-reorder-change', {
      bubbles: true,
      detail,
    }),
  );
}

/** A row shows when its checkbox is checked, or, a tile, when it is not hidden. */
function shows(row: HTMLElement): boolean {
  const box = row.querySelector<HTMLInputElement>('input[type="checkbox"]');
  return box ? box.checked : !row.hasAttribute('data-hidden');
}
