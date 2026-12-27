import { wireReorders } from './actions/wire-reorders.ts';

export { fillWords } from '../combobox/calculations/combobox-search.ts';
export type { ReorderMoveDetail } from './actions/move-row.ts';
export type { ReorderChangeDetail } from './actions/say-reorder-change.ts';
export type { ReorderToggleDetail } from './actions/wire-reorders.ts';
export { dropIndex, keyMove, moveItem } from './calculations/reorder-moves.ts';
export { REORDER_WORDS, type ReorderWords } from './data/reorder-words.ts';

/** The ReorderableChecklists and ReorderableTiles of a page, or of a part of it (or one, as root). */
export function reorders(window: Window, root: ParentNode = window.document): void {
  wireReorders(window, root);
}
