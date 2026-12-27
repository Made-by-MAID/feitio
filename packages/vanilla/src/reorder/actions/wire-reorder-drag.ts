import { dropIndex, type Point, type ReorderLayout } from '../calculations/reorder-moves.ts';
import { announce } from './announce.ts';
import { moveRow } from './move-row.ts';
import { reorderRows } from './reorder-rows.ts';

/** How far the hand goes before a press on the handle becomes a drag. */
const SLACK = 4;

/**
 * Dragging an item by its handle, with a mouse, a pen or a finger: the item lifts and follows the
 * hand directly (no transition), a dashed gap opens where it would land and the others make room.
 * Letting go moves it there; Esc takes it back. A drag never also counts as a press of the handle.
 */
export function wireReorderDrag(window: Window, root: HTMLElement): void {
  const doc = window.document;
  const layout: ReorderLayout = root.dataset.layout === 'tiles' ? 'tiles' : 'list';
  let dragged = false;

  // The click that ends a drag is not a press of the handle (it would pick the item up).
  root.addEventListener(
    'click',
    (event) => {
      if (!dragged) return;
      dragged = false;
      event.stopImmediatePropagation();
      event.preventDefault();
    },
    true,
  );

  root.addEventListener('pointerdown', (event) => {
    const handle = (event.target as Element).closest<HTMLElement>('.handle');
    const row = handle?.closest<HTMLElement>('li[data-id]');
    const list = row?.parentElement;
    if (!handle || !row || !list || !root.contains(row) || event.button !== 0) return;
    dragged = false;
    const sx = event.clientX;
    const sy = event.clientY;
    const rtl = window.getComputedStyle(root).direction === 'rtl';
    let gap: HTMLElement | undefined;
    let start: Point = { x: 0, y: 0 };
    let others: HTMLElement[] = [];
    handle.setPointerCapture?.(event.pointerId);

    function lift(): void {
      const r = row?.getBoundingClientRect();
      const l = list?.getBoundingClientRect();
      if (!row || !list || !r || !l) return;
      start = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      others = reorderRows(root).filter((o) => o !== row);
      gap = doc.createElement('li');
      gap.className = 'gap';
      gap.setAttribute('aria-hidden', 'true');
      gap.style.inlineSize = `${r.width}px`;
      gap.style.blockSize = `${r.height}px`;
      row.before(gap);
      row.style.insetInlineStart = `${r.left - l.left - list.clientLeft}px`;
      row.style.insetBlockStart = `${r.top - l.top - list.clientTop}px`;
      row.style.inlineSize = `${r.width}px`;
      row.setAttribute('data-lifted', '');
      row.setAttribute('data-motion', 'direct');
      root.setAttribute('data-dragging', '');
      announce(root, row, 'grabbed');
    }

    function onMove(e: PointerEvent): void {
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (!gap) {
        if (Math.hypot(dx, dy) < SLACK) return;
        lift();
      }
      if (!row || !gap) return;
      row.style.transform = `translate(${dx}px, ${dy}px)`;
      const middles = others.map((o) => {
        const r = o.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      const at = dropIndex(middles, { x: start.x + dx, y: start.y + dy }, layout, rtl);
      const before = others[at];
      if (before) {
        if (gap.nextElementSibling !== before) before.before(gap);
      } else if (others.length) others[others.length - 1]?.after(gap);
    }

    function finish(keep: boolean): void {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('keydown', onKey);
      if (!row || !gap) return;
      dragged = true;
      const at = [...(list?.children ?? [])]
        .filter((c) => c === gap || others.includes(c as HTMLElement))
        .indexOf(gap);
      gap.remove();
      gap = undefined;
      for (const name of ['data-lifted', 'data-motion']) row.removeAttribute(name);
      root.removeAttribute('data-dragging');
      for (const p of ['transform', 'inset-inline-start', 'inset-block-start', 'inline-size'])
        row.style.removeProperty(p);
      if (keep && moveRow(window, root, row, at)) announce(root, row, 'dropped');
      else announce(root, row, 'cancelled');
    }

    function onUp(): void {
      finish(true);
    }
    function onCancel(): void {
      finish(false);
    }
    function onKey(e: KeyboardEvent): void {
      if (e.key !== 'Escape' || !gap) return;
      e.preventDefault();
      finish(false);
    }

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('keydown', onKey);
  });
}
