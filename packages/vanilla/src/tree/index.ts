import { wireTrees } from './actions/wire-trees.ts';

export { fillWords } from '../combobox/calculations/combobox-search.ts';
export type { TreeChangeDetail } from './actions/wire-trees.ts';
export { groupState } from './calculations/tree-state.ts';
export { TREE_WORDS, type TreeWords } from './data/tree-words.ts';

/** The CheckboxTrees of a page, or of a part of it (or one, given as root). */
export function trees(window: Window, root: ParentNode = window.document): void {
  wireTrees(window, root);
}
