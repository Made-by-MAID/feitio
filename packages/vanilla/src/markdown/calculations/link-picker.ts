import { matchRange } from '../../combobox/calculations/combobox-search.ts';
import type { Note } from '../data/markdown-editor.ts';
import { relativePath } from './note-paths.ts';

/**
 * The link being typed before the caret: where its "[[" starts and what was typed after it, or
 * undefined when the caret is not inside one (a line break or a "]" ends it).
 */
export function typedLink(before: string): { start: number; query: string } | undefined {
  const start = before.lastIndexOf('[[');
  if (start === -1) return undefined;
  const query = before.slice(start + 2);
  if (/[\]\n[]/.test(query)) return undefined;
  return { start, query };
}

/** The notes whose name or path holds what was typed (all of them for nothing typed), at most max. */
export function matchingNotes(notes: Note[], query: string, max = 8): Note[] {
  return notes
    .filter((note) => !query.trim() || matchRange(`${note.name} ${note.path}`, query))
    .slice(0, max);
}

/** A name with what Markdown would read as the link's end escaped. */
function escapeLabel(name: string): string {
  return name.replace(/[\\[\]]/g, '\\$&');
}

/**
 * The relative Markdown link to a note, from the note at `from`: [name](path.md). Spaces and
 * parentheses in the path are encoded so the link stays whole.
 */
export function noteLink(note: Note, from = ''): string {
  const path = encodeURI(relativePath(from, note.path)).replace(/\(/g, '%28').replace(/\)/g, '%29');
  return `[${escapeLabel(note.name)}](${path})`;
}

/**
 * What a pick replaces: from the "[[" to the caret, with the "]]" that may follow the caret, so the
 * typed text becomes the link and no bracket is left behind.
 */
export function linkRange(text: string, start: number, caret: number): [number, number] {
  return [start, text.startsWith(']]', caret) ? caret + 2 : caret];
}
