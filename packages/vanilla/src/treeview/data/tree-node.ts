/** One item of a Tree: a file (no children) or a folder (children, even none). */
export interface TreeNode {
  /** Unique in the tree: what the events and current name. */
  id: string;
  /** What the row shows, whole in its title when it is cut. */
  name: string;
  /** A file that is a link: the row is that link. */
  href?: string;
  /** A folder's count, at its right; without it, the files under it are counted. */
  count?: number;
  /** A folder's items. A folder with none says `empty` (or the tree's words) when open. */
  children?: TreeNode[];
  /** Starts open. The folders that lead to the current item always do. */
  open?: boolean;
  /** What an empty folder says when open ("Nothing here: what comes in is moved by the curation."). */
  empty?: string;
}

/** What a Tree says, in Portuguese unless the page gives its own words. */
export interface TreeViewWords {
  /** A folder's count, for screen readers ({n}): "101 itens". */
  items: string;
  /** The same for one: "1 item". */
  item: string;
  /** An open folder with nothing in it, when the folder does not say its own. */
  empty: string;
  /** A filter that matches nothing ({query}). */
  none: string;
}

export const TREE_VIEW_WORDS: TreeViewWords = {
  items: '{n} itens',
  item: '{n} item',
  empty: 'Nada aqui.',
  none: 'Nada encontrado para “{query}”.',
};

/** A folder opening or closing (feitio-treeview-toggle, cancelable: a framework that draws the rows prevents it). */
export interface TreeToggleDetail {
  id: string;
  open: boolean;
}

/** An item that is not a link, picked with a click or Enter (feitio-treeview-activate). */
export interface TreeActivateDetail {
  id: string;
}
