/** A note the editor can link to: its name, as a person knows it, and its path in the collection. */
export interface Note {
  name: string;
  /** From the collection's root, with its extension: "tasks/publicacao.md". */
  path: string;
}

/** A link to a note found in the source: where it is, what it points to and how it is written. */
export interface NoteLink {
  /** Where it starts and ends in the source, [start, end). */
  start: number;
  end: number;
  /** wiki: [[target]] or [[words|target]]; markdown: [words](target.md). */
  kind: 'wiki' | 'markdown';
  /** What it points to, as written. */
  target: string;
  /** The words it shows. */
  label: string;
}

/** The three ways of seeing the text: the source, the note as it reads, or both side by side. */
export type MarkdownView = 'write' | 'preview' | 'side';

/**
 * What a MarkdownEditor says, in Portuguese unless the page gives its own words. Blanks: {n} a
 * number, {names} the links that lead nowhere.
 */
export interface MarkdownEditorWords {
  /** The group of views' name. */
  view: string;
  write: string;
  preview: string;
  side: string;
  /** The kind of text, on the right of the bar. */
  kind: string;
  /** One link leads to no note. */
  brokenOne: string;
  /** Several links lead to no note. */
  brokenMany: string;
  /** The list of notes, open: how to use it. */
  pickHint: string;
  /** The list shows one note. */
  pickOne: string;
  /** The notes the list shows ({n}). */
  pickCount: string;
  /** No note matches what was typed. */
  pickNothing: string;
  /** The list's name. */
  notes: string;
}

export const MARKDOWN_EDITOR_WORDS: MarkdownEditorWords = {
  view: 'Ver',
  write: 'Escrever',
  preview: 'Prévia',
  side: 'Lado a lado',
  kind: 'Markdown',
  brokenOne: '{n} link não leva a nenhuma nota: {names}',
  brokenMany: '{n} links não levam a nenhuma nota: {names}',
  pickHint: '↑ ↓ escolhe · Enter liga · Esc mantém o texto',
  pickOne: '1 nota',
  pickCount: '{n} notas',
  pickNothing: 'Nenhuma nota com esse nome',
  notes: 'Notas',
};
