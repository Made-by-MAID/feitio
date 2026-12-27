/**
 * Rich text as Feitio keeps it: a few forms (bold, italic, links, lists, line breaks), so what is
 * written is what is read. A run is a piece of text with one set of forms; a line break is "\n".
 */
export interface Run {
  text: string;
  bold?: boolean;
  italic?: boolean;
  /** A link's address, already checked to be safe. */
  href?: string;
}

/** A paragraph, or a list whose items are runs. */
export type Block =
  | { kind: 'paragraph'; runs: Run[] }
  | { kind: 'list'; ordered: boolean; items: Run[][] };

/** The forms a tool of the editor turns on and off. */
export type Tool = 'bold' | 'italic' | 'list' | 'link';
