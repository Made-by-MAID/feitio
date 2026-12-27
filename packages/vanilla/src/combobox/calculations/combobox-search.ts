/** Text as a search compares it: lower case, no accents ("Ação" finds "acao"). */
export function searchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/**
 * Where the query is in the text, as [start, end) in the text itself, case and accents ignored, so
 * the matching part can be set in heavy type. Undefined when it is not there or nothing was typed.
 */
export function matchRange(text: string, query: string): [number, number] | undefined {
  const wanted = searchText(query.trim());
  if (!wanted) return undefined;
  // Each letter of the text, searchable, with where it starts: an accent never shifts the match.
  const letters = [...text];
  let flat = '';
  const starts: number[] = [];
  let at = 0;
  for (const letter of letters) {
    const plain = searchText(letter);
    for (let i = 0; i < plain.length; i += 1) starts.push(at);
    flat += plain;
    at += letter.length;
  }
  starts.push(at);
  const found = flat.indexOf(wanted);
  if (found === -1) return undefined;
  const end = starts[found + wanted.length] ?? at;
  return [starts[found] ?? 0, end];
}

/**
 * The options a list shows for a query: those that match (all of them when nothing is typed), never
 * one left out (already picked), at most max at a time, and how many more match than show.
 */
export function visibleOptions(
  texts: string[],
  query: string,
  max: number,
  leftOut: boolean[] = [],
): { shown: number[]; more: number } {
  const typed = query.trim() !== '';
  const matching = texts
    .map((text, index) => ({ text, index }))
    .filter(({ text, index }) => !leftOut[index] && (!typed || matchRange(text, query)))
    .map(({ index }) => index);
  return { shown: matching.slice(0, max), more: Math.max(0, matching.length - max) };
}

/** The option the arrows lead to, wrapping at both ends; undefined for any other key. */
export function nextOptionIndex(key: string, current: number, count: number): number | undefined {
  if (count === 0) return undefined;
  if (key === 'ArrowDown') return (current + 1) % count;
  if (key === 'ArrowUp') return current <= 0 ? count - 1 : current - 1;
  return undefined;
}

/** Fills a text's blanks ({item}, {n}) with their values; a blank with no value stays as it is. */
export function fillWords(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (blank, name: string) =>
    name in values ? String(values[name]) : blank,
  );
}

/** An option as the list holds it: the value it stands for and the text it shows. */
export type ComboboxOption = { value: string; text: string };

/** Options given as plain words or as value and text, always as value and text. */
export function toOptions(options: (string | ComboboxOption)[]): ComboboxOption[] {
  return options.map((o) => (typeof o === 'string' ? { value: o, text: o } : o));
}
