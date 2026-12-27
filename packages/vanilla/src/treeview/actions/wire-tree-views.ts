import { isTypeAheadKey, treeKey, typeAhead } from '../calculations/tree-keys.ts';
import type { TreeActivateDetail } from '../data/tree-node.ts';
import { TYPE_AHEAD_PAUSE } from '../data/tree-timing.ts';
import { focusRow } from './focus-row.ts';
import { rowsInSight } from './rows-in-sight.ts';
import { toggleFolder } from './toggle-folder.ts';

const wired = new WeakSet<HTMLElement>();

function isFolder(row: HTMLElement): boolean {
  return row.hasAttribute('aria-expanded');
}

function activate(window: Window, tree: HTMLElement, row: HTMLElement): void {
  const detail: TreeActivateDetail = { id: row.dataset.id ?? '' };
  tree.dispatchEvent(
    new (window as Window & typeof globalThis).CustomEvent('feitio-treeview-activate', {
      bubbles: true,
      detail,
    }),
  );
}

/**
 * Wires every Tree under root (root itself included), each only once: one Tab stop that the arrows
 * move (↑ ↓, Home, End; → opens or enters, ← closes or goes up), Enter and a click open a folder or
 * pick an item (a link goes on its own), and typing letters jumps to the next name that starts so.
 */
export function wireTreeViews(window: Window, root: ParentNode): void {
  // Wired on the Tree's box, not on its list: a filter that matches nothing has no list, and a
  // framework may draw a new one when something matches again.
  const trees = [...root.querySelectorAll<HTMLElement>('.feitio-treeview')];
  if ((root as Element).matches?.('.feitio-treeview')) trees.unshift(root as HTMLElement);
  for (const tree of trees) {
    if (wired.has(tree)) continue;
    wired.add(tree);
    let typed = '';
    let typedAt = Number.NEGATIVE_INFINITY;
    tree.addEventListener('focusin', (event) => {
      const row = (event.target as Element).closest<HTMLElement>('[role="treeitem"]');
      if (row) focusRow(tree, row);
    });
    tree.addEventListener('click', (event) => {
      const row = (event.target as Element).closest<HTMLElement>('[role="treeitem"]');
      if (!row) return;
      focusRow(tree, row);
      if (isFolder(row))
        toggleFolder(window, tree, row, row.getAttribute('aria-expanded') !== 'true');
      else if (!row.hasAttribute('href')) activate(window, tree, row);
    });
    tree.addEventListener('keydown', (event) => {
      const rows = rowsInSight(tree);
      const row = (event.target as Element).closest<HTMLElement>('[role="treeitem"]');
      const index = row ? rows.indexOf(row) : -1;
      if (index < 0) return;
      if (isTypeAheadKey(event)) {
        typed = event.timeStamp - typedAt > TYPE_AHEAD_PAUSE ? event.key : typed + event.key;
        typedAt = event.timeStamp;
        const names = rows.map((r) => r.querySelector('.name')?.textContent ?? '');
        const found = typeAhead(names, index, typed);
        if (found >= 0) focusRow(tree, rows[found] as HTMLElement);
        event.preventDefault();
        return;
      }
      const move = treeKey(
        event.key,
        rows.map((r) => ({
          level: Number(r.getAttribute('aria-level')),
          folder: isFolder(r),
          open: r.getAttribute('aria-expanded') === 'true',
        })),
        index,
      );
      if (!move) return;
      // A link picked with Enter goes on its own.
      if ('activate' in move && row?.hasAttribute('href')) return;
      event.preventDefault();
      if ('focus' in move) focusRow(tree, rows[move.focus] as HTMLElement);
      else if ('toggle' in move)
        toggleFolder(window, tree, rows[move.toggle] as HTMLElement, move.open);
      else activate(window, tree, rows[move.activate] as HTMLElement);
    });
  }
}
