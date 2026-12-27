import { wireTreeViews } from './actions/wire-tree-views.ts';

export { fillWords } from '../combobox/calculations/combobox-search.ts';
export {
  isTypeAheadKey,
  type KeyRow,
  type TreeMove,
  treeKey,
  typeAhead,
} from './calculations/tree-keys.ts';
export {
  type NamePart,
  nameParts,
  openIds,
  type TreeViewNode,
  tabStop,
  treeView,
} from './calculations/tree-view.ts';
export {
  TREE_VIEW_WORDS,
  type TreeActivateDetail,
  type TreeNode,
  type TreeToggleDetail,
  type TreeViewWords,
} from './data/tree-node.ts';

/** The Trees of a page, or of a part of it (or one, given as root). */
export function treeViews(window: Window, root: ParentNode = window.document): void {
  wireTreeViews(window, root);
}
