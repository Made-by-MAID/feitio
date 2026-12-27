/**
 * What a ReorderableChecklist or ReorderableTiles says, in Portuguese unless the page gives its own
 * words. Blanks: {item} the item's name, {n} its place, {total} how many there are.
 */
export interface ReorderWords {
  /** The handle's name. */
  handle: string;
  /** How to move with the keyboard, read when the handle takes the focus. */
  help: string;
  /** Picked up. */
  grabbed: string;
  /** Each move: "Words, 2 of 3". */
  moved: string;
  /** Put down. */
  dropped: string;
  /** The move was undone (Esc). */
  cancelled: string;
  /** ReorderableTiles: the button that hides a tile. */
  hide: string;
  /** ReorderableTiles: the button that brings a hidden tile back. */
  show: string;
}

export const REORDER_WORDS: ReorderWords = {
  handle: 'Mover {item}',
  help: 'Espaço pega; as setas movem; Espaço solta; Esc desfaz.',
  grabbed: '{item} pego, {n} de {total}.',
  moved: '{item}, {n} de {total}',
  dropped: '{item} solto, {n} de {total}.',
  cancelled: 'Desfeito: {item} de volta, {n} de {total}.',
  hide: 'Esconder',
  show: 'Mostrar',
};
