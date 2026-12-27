import { fillCount, tableSelection } from '../calculations/table-selection.ts';

/**
 * Brings a DataTable in line with its row boxes: the header box checked or half checked, the
 * selection bar in place of the filters while something is selected (data-selecting), how many it
 * says, and the offer to select every row of the list once the whole page is. Says what is selected
 * with feitio-selection: { keys, all }, all meaning every row of the list, not only this page.
 */
export function syncSelection(window: Window, table: HTMLElement): void {
  const boxes = [
    ...table.querySelectorAll<HTMLInputElement>('tbody td.select input[type="checkbox"]'),
  ];
  const header = table.querySelector<HTMLInputElement>('thead th.select input[type="checkbox"]');
  const total = table.dataset.total === undefined ? undefined : Number(table.dataset.total);
  const state = tableSelection(
    boxes.map((box) => box.checked),
    total,
  );
  if (state.page !== 'all') delete table.dataset.all;
  const all = table.dataset.all !== undefined;
  if (header) {
    header.checked = state.page === 'all';
    header.indeterminate = state.page === 'some';
  }
  table.toggleAttribute('data-selecting', state.count > 0);
  const bar = table.querySelector<HTMLElement>('.selection');
  const count = bar?.querySelector<HTMLElement>('.count');
  if (count && state.count > 0)
    count.textContent = fillCount(
      count.dataset.label ?? '{n}',
      all && total !== undefined ? total : state.count,
    );
  const offer = bar?.querySelector<HTMLElement>('.all');
  if (offer) offer.hidden = !state.offerAll || all;
  table.dispatchEvent(
    new (window as Window & typeof globalThis).CustomEvent('feitio-selection', {
      bubbles: true,
      detail: { keys: boxes.filter((box) => box.checked).map((box) => box.value), all },
    }),
  );
}
