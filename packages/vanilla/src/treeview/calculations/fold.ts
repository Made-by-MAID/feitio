/** A letter as a search compares it: lower case, without its accent. */
function foldChar(char: string): string {
  return char.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/**
 * A text folded for searching (lower case, no accents), with where each folded letter came from in
 * the original, so a match found in the folded text can be marked in the original.
 */
export function foldText(text: string): { folded: string; from: number[] } {
  let folded = '';
  const from: number[] = [];
  let at = 0;
  for (const char of text) {
    for (const letter of foldChar(char)) {
      folded += letter;
      from.push(at);
    }
    at += char.length;
  }
  return { folded, from };
}

/** A query folded the same way. */
export function foldQuery(query: string): string {
  return foldText(query.trim()).folded;
}
