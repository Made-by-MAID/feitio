/** What a CheckboxTree says, in Portuguese unless the page gives its own words. */
export interface TreeWords {
  /** How many of a group are on: {n} of {total}. */
  count: string;
  /** The name of the button that opens and closes a group ({group}). */
  toggle: string;
}

export const TREE_WORDS: TreeWords = {
  count: '{n} de {total}',
  toggle: 'Itens de {group}',
};
