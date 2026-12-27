import { fillWords } from '../../combobox/calculations/combobox-search.ts';
import { reorderRows, rowName } from './reorder-rows.ts';

/**
 * Says where an item is now, in the words of the root's data attribute (grabbed, moved, dropped or
 * cancelled), through its status line: "Palavras, 2 de 3".
 */
export function announce(root: HTMLElement, row: HTMLElement, words: string): void {
  const status = root.querySelector<HTMLElement>(':scope > [role="status"]');
  const rows = reorderRows(root);
  if (!status) return;
  status.textContent = fillWords(root.dataset[words] ?? '', {
    item: rowName(row),
    n: rows.indexOf(row) + 1,
    total: rows.length,
  });
}
