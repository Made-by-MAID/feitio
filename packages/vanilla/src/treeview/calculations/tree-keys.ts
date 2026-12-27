import { foldQuery, foldText } from './fold.ts';

/** A row in sight, as the keys see it. */
export interface KeyRow {
  level: number;
  folder: boolean;
  open: boolean;
}

/** What a key does: move the focus to a row, open or close a folder, or pick an item. */
export type TreeMove =
  | { focus: number }
  | { toggle: number; open: boolean }
  | { activate: number }
  | undefined;

/**
 * A key on the row at index, among the rows in sight: ↑ ↓ move, Home and End go to the ends, → opens a
 * closed folder or enters an open one, ← closes an open folder or goes up to the folder it is in,
 * Enter opens or closes a folder and picks an item.
 */
export function treeKey(key: string, rows: readonly KeyRow[], index: number): TreeMove {
  const row = rows[index];
  if (!row) return undefined;
  if (key === 'ArrowDown') return index + 1 < rows.length ? { focus: index + 1 } : undefined;
  if (key === 'ArrowUp') return index > 0 ? { focus: index - 1 } : undefined;
  if (key === 'Home') return { focus: 0 };
  if (key === 'End') return { focus: rows.length - 1 };
  if (key === 'Enter') return row.folder ? { toggle: index, open: !row.open } : { activate: index };
  if (key === 'ArrowRight') {
    if (!row.folder) return undefined;
    if (!row.open) return { toggle: index, open: true };
    const next = rows[index + 1];
    return next && next.level > row.level ? { focus: index + 1 } : undefined;
  }
  if (key === 'ArrowLeft') {
    if (row.folder && row.open) return { toggle: index, open: false };
    for (let at = index - 1; at >= 0; at--)
      if ((rows[at] as KeyRow).level < row.level) return { focus: at };
  }
  return undefined;
}

/**
 * Type-ahead: the next row whose name starts with what was typed, folded (no case, no accent). One
 * letter looks after the row in focus, so pressing it again goes on to the next; more letters start
 * at the row in focus, so it stays while it still matches. -1 when none does.
 */
export function typeAhead(names: readonly string[], from: number, typed: string): number {
  const query = foldQuery(typed);
  if (!query || names.length === 0) return -1;
  const start = query.length === 1 ? from + 1 : from;
  for (let step = 0; step < names.length; step++) {
    const at = (((start + step) % names.length) + names.length) % names.length;
    if (foldText(names[at] as string).folded.startsWith(query)) return at;
  }
  return -1;
}

/** Whether a key is a letter to type ahead with: one character, no Ctrl, Alt or Cmd. */
export function isTypeAheadKey(event: {
  key: string;
  ctrlKey: boolean;
  altKey: boolean;
  metaKey: boolean;
}): boolean {
  return (
    event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.altKey && !event.metaKey
  );
}
