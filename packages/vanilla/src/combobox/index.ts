import { wireComboboxes } from './actions/wire-comboboxes.ts';

export type { ComboboxChangeDetail, ComboboxSearchDetail } from './actions/wire-comboboxes.ts';
export {
  type ComboboxOption,
  fillWords,
  matchRange,
  nextOptionIndex,
  searchText,
  toOptions,
  visibleOptions,
} from './calculations/combobox-search.ts';
export { COMBOBOX_WORDS, type ComboboxWords } from './data/combobox-words.ts';

/** The Combobox and MultiSelector of a page, or of a part of it (or one, given as root). */
export function comboboxes(window: Window, root: ParentNode = window.document): void {
  wireComboboxes(window, root);
}
