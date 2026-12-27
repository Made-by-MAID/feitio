/**
 * What a Combobox or MultiSelector says, in Portuguese unless the page gives its own words. Blanks:
 * {query} what was typed, {n} a number, {max} the most it takes, {item} a pick.
 */
export interface ComboboxWords {
  /** Nothing matches what was typed. */
  nothing: string;
  /** More match than the list shows at once. */
  more: string;
  /** The page is searching (an asynchronous list). */
  busy: string;
  /** The filter look: the value when nothing is chosen. */
  all: string;
  /** MultiSelector: the remove button of a pick. */
  remove: string;
  /** MultiSelector: it holds the most it takes. */
  full: string;
}

export const COMBOBOX_WORDS: ComboboxWords = {
  nothing: 'Nada chamado “{query}”. Confira a grafia.',
  more: 'Mais {n}: continue digitando.',
  busy: 'Buscando…',
  all: 'Todos',
  remove: 'Tirar {item}',
  full: '{n} de {max}: tire um para pôr outro.',
};
