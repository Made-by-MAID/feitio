import { fillWords, matchRange, visibleOptions } from '../calculations/combobox-search.ts';

/** The parts of a Combobox or MultiSelector its behavior works on. */
export interface ComboboxParts {
  box: HTMLElement;
  input: HTMLInputElement;
  pop: HTMLElement;
  list: HTMLElement;
  note: HTMLElement;
  multiple: boolean;
}

/** The list's options, in order. */
export function optionsOf(parts: ComboboxParts): HTMLElement[] {
  return [...parts.list.querySelectorAll<HTMLElement>('[role="option"]')];
}

/**
 * Shows the options for a query: only those that match (all, when the page already searched), never
 * one already picked in a MultiSelector, at most data-max of them, with the matching part in a mark.
 * The note under them says what the list cannot show: nothing matches, more match, or it is searching.
 * Hands back the options in view.
 */
export function showOptions(
  window: Window,
  parts: ComboboxParts,
  query: string,
  busy = false,
): HTMLElement[] {
  const { box, note, multiple } = parts;
  const all = optionsOf(parts);
  const texts = all.map((o) => o.textContent ?? '');
  const max = Number(box.dataset.max) || 8;
  const searched = box.hasAttribute('data-async');
  const leftOut = multiple ? all.map((o) => o.hasAttribute('data-chosen')) : [];
  const { shown, more } = visibleOptions(texts, searched ? '' : query, max, leftOut);
  all.forEach((option, i) => {
    option.hidden = !shown.includes(i);
    mark(window, option, texts[i] ?? '', query);
  });
  const typed = query.trim();
  if (busy) note.textContent = box.dataset.busy ?? '';
  else if (!shown.length && typed)
    note.textContent = fillWords(box.dataset.nothing ?? '', { query: typed });
  else note.textContent = more ? fillWords(box.dataset.more ?? '', { n: more }) : '';
  return shown.map((i) => all[i] as HTMLElement);
}

/** Sets the part of an option's text that matches the query in a mark (heavy type), or none. */
function mark(window: Window, option: HTMLElement, text: string, query: string): void {
  const range = matchRange(text, query);
  const marked = option.querySelector('mark');
  if (!range) {
    if (marked) option.textContent = text;
    return;
  }
  const [start, end] = range;
  const doc = window.document;
  const heavy = doc.createElement('mark');
  heavy.textContent = text.slice(start, end);
  option.replaceChildren(
    doc.createTextNode(text.slice(0, start)),
    heavy,
    doc.createTextNode(text.slice(end)),
  );
}
