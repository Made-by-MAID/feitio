import { keyMove, type ReorderLayout } from '../calculations/reorder-moves.ts';
import { announce } from './announce.ts';
import { moveRow } from './move-row.ts';
import { reorderRows } from './reorder-rows.ts';
import { sayReorderChange } from './say-reorder-change.ts';
import { wireReorderDrag } from './wire-reorder-drag.ts';

/** A tile hidden or shown (feitio-reorder-toggle), cancelable: a framework that owns the tiles
 * cancels it and renders the change itself. */
export interface ReorderToggleDetail {
  id: string;
  hidden: boolean;
}

const wired = new WeakSet<HTMLElement>();

/**
 * Wires every ReorderableChecklist and ReorderableTiles under root (root itself included), each only
 * once. The handle is a button: pressing it picks the item up, the arrows (Home and End too) move it,
 * pressing it again or leaving puts it down, Esc takes it back; every step is said. Dragging the
 * handle does the same with a pointer. A tile's button hides or shows it; a row's checkbox, what
 * shows. Every change says so in a feitio-reorder-change event.
 */
export function wireReorders(window: Window, root: ParentNode): void {
  const all = [...root.querySelectorAll<HTMLElement>('.feitio-reorder')];
  if ((root as Element).matches?.('.feitio-reorder')) all.unshift(root as HTMLElement);
  for (const box of all) {
    if (wired.has(box)) continue;
    wired.add(box);
    wireOne(window, box);
    wireReorderDrag(window, box);
  }
}

function wireOne(window: Window, root: HTMLElement): void {
  const layout: ReorderLayout = root.dataset.layout === 'tiles' ? 'tiles' : 'list';
  let held: { row: HTMLElement; from: number } | undefined;
  // A framework that re-renders the moved row may take the focus away for a moment: not a leave.
  let moving = false;

  function release(words: 'dropped' | 'cancelled'): void {
    if (!held) return;
    const { row, from } = held;
    held = undefined;
    row.removeAttribute('data-held');
    if (words === 'cancelled') {
      moving = true;
      moveRow(window, root, row, from);
      moving = false;
    }
    announce(root, row, words);
  }

  root.addEventListener('click', (event) => {
    const target = event.target as Element;
    const handle = target.closest<HTMLElement>('.handle');
    const row = target.closest<HTMLElement>('li[data-id]');
    if (!row || !root.contains(row)) return;
    if (handle) {
      if (held?.row === row) {
        release('dropped');
        return;
      }
      release('dropped');
      held = { row, from: reorderRows(root).indexOf(row) };
      row.setAttribute('data-held', '');
      announce(root, row, 'grabbed');
      return;
    }
    if (target.closest('.toggle')) toggle(window, root, row);
  });

  root.addEventListener('keydown', (event) => {
    if (!held?.row.contains(event.target as Node)) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      release('cancelled');
      return;
    }
    const rows = reorderRows(root);
    const index = rows.indexOf(held.row);
    const rtl = window.getComputedStyle(root).direction === 'rtl';
    const to = keyMove(event.key, index, rows.length, layout, rtl);
    if (to === undefined) return;
    event.preventDefault();
    moving = true;
    const moved = moveRow(window, root, held.row, to);
    moving = false;
    if (moved) announce(root, held.row, 'moved');
  });

  root.addEventListener('focusout', (event) => {
    if (moving || !held || held.row.contains(event.relatedTarget as Node | null)) return;
    release('dropped');
  });

  root.addEventListener('change', (event) => {
    if ((event.target as Element).matches('input[type="checkbox"]')) sayReorderChange(window, root);
  });
}

/** Hides a tile, or brings a hidden one back; it stays in place, dashed, either way. */
function toggle(window: Window, root: HTMLElement, row: HTMLElement): void {
  const hidden = !row.hasAttribute('data-hidden');
  const detail: ReorderToggleDetail = { id: row.dataset.id ?? '', hidden };
  const event = new (window as Window & typeof globalThis).CustomEvent('feitio-reorder-toggle', {
    bubbles: true,
    cancelable: true,
    detail,
  });
  if (root.dispatchEvent(event)) {
    row.toggleAttribute('data-hidden', hidden);
    const word = row.querySelector('.toggle .word');
    if (word) word.textContent = (hidden ? root.dataset.show : root.dataset.hide) ?? '';
  }
  sayReorderChange(window, root);
}
