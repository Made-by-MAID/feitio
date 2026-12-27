import { moveItem } from '../calculations/reorder-moves.ts';
import { reorderRows } from './reorder-rows.ts';
import { sayReorderChange } from './say-reorder-change.ts';

/** A move asked of a ReorderableChecklist or ReorderableTiles (feitio-reorder-move), cancelable: a
 * framework that owns the items cancels it and renders the new order itself. */
export interface ReorderMoveDetail {
  id: string;
  from: number;
  to: number;
  order: string[];
}

/**
 * Moves an item to a new place: a feitio-reorder-move event first (a framework may cancel it and
 * move the item itself), then the move, then feitio-reorder-change. The others move around it, so
 * the handle in the hand keeps the focus; if a framework moved it anyway, the focus comes back.
 */
export function moveRow(window: Window, root: HTMLElement, row: HTMLElement, to: number): boolean {
  const rows = reorderRows(root);
  const from = rows.indexOf(row);
  if (from === -1 || to === from || to < 0 || to >= rows.length) return false;
  const focused = window.document.activeElement as HTMLElement | null;
  const detail: ReorderMoveDetail = {
    id: row.dataset.id ?? '',
    from,
    to,
    order: moveItem(
      rows.map((r) => r.dataset.id ?? ''),
      from,
      to,
    ),
  };
  const move = new (window as Window & typeof globalThis).CustomEvent('feitio-reorder-move', {
    bubbles: true,
    cancelable: true,
    detail,
  });
  if (root.dispatchEvent(move)) {
    if (to < from) row.after(...rows.slice(to, from));
    else row.before(...rows.slice(from + 1, to + 1));
  }
  if (focused && row.contains(focused) && window.document.activeElement !== focused)
    focused.focus();
  sayReorderChange(window, root);
  return true;
}
