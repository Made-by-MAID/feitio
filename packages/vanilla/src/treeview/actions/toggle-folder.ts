import type { TreeToggleDetail } from '../data/tree-node.ts';
import { focusRow } from './focus-row.ts';

/**
 * Opens or closes a folder of a Tree. It says so first (feitio-treeview-toggle, cancelable): a
 * framework that draws the rows from its state prevents it and draws them. Otherwise the folder opens
 * here, and its items, kept in a template while it was closed, come into the page the first time.
 * Closing a folder with the focus inside brings the focus to the folder.
 */
export function toggleFolder(
  window: Window,
  tree: HTMLElement,
  row: HTMLElement,
  open: boolean,
): void {
  const group = row.nextElementSibling as HTMLElement | null;
  if (!open && group?.contains(row.ownerDocument.activeElement)) focusRow(tree, row);
  const detail: TreeToggleDetail = { id: row.dataset.id ?? '', open };
  const go = tree.dispatchEvent(
    new (window as Window & typeof globalThis).CustomEvent('feitio-treeview-toggle', {
      bubbles: true,
      cancelable: true,
      detail,
    }),
  );
  if (!go) return;
  row.setAttribute('aria-expanded', String(open));
  if (group?.getAttribute('role') !== 'group') return;
  group.hidden = !open;
  const waiting = group.querySelector<HTMLTemplateElement>(':scope > template');
  if (open && waiting) {
    group.append(waiting.content);
    waiting.remove();
  }
}
