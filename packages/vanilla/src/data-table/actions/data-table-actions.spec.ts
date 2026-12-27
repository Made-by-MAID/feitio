import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import { syncSelection } from './sync-selection.ts';
import { wireDataTables } from './wire-data-tables.ts';

const markup = `<div class="feitio-data-table" data-total="48">
  <div class="filters">Filters</div>
  <div class="selection" role="toolbar"><span class="count" data-label="{n} posts selected"></span><button type="button" class="all" hidden>Select all 48</button><button type="button" class="clear">Clear</button></div>
  <table><thead><tr><th class="select"><input type="checkbox" aria-label="All"></th><th>Post</th></tr></thead>
  <tbody>
    <tr><td class="select"><input type="checkbox" value="p1" aria-label="p1"></td><td>p1</td></tr>
    <tr><td class="select"><input type="checkbox" value="p2" aria-label="p2"></td><td>p2</td></tr>
    <tr><td class="select"><input type="checkbox" value="p3" aria-label="p3"></td><td>p3</td></tr>
  </tbody></table></div>`;

function page(html = markup): {
  window: Window;
  table: HTMLElement;
  header: HTMLInputElement;
  rows: HTMLInputElement[];
  events: { keys: string[]; all: boolean }[];
} {
  const happy = new HappyWindow();
  happy.document.body.innerHTML = html;
  const window = happy as unknown as Window;
  const table = window.document.querySelector('.feitio-data-table') as HTMLElement;
  const events: { keys: string[]; all: boolean }[] = [];
  table.addEventListener('feitio-selection', (event) =>
    events.push((event as CustomEvent<{ keys: string[]; all: boolean }>).detail),
  );
  return {
    window,
    table,
    header: table.querySelector('thead input') as HTMLInputElement,
    rows: [...table.querySelectorAll<HTMLInputElement>('tbody input')],
    events,
  };
}

function toggle(window: Window, box: HTMLInputElement): void {
  box.checked = !box.checked;
  box.dispatchEvent(new (window as Window & typeof globalThis).Event('change', { bubbles: true }));
}

test('checking a row brings the selection bar, says how many, and half checks the header', () => {
  const { window, table, header, rows, events } = page();
  wireDataTables(window, window.document);
  expect(table.hasAttribute('data-selecting')).toBe(false);
  toggle(window, rows[1] as HTMLInputElement);
  expect(table.hasAttribute('data-selecting')).toBe(true);
  expect(table.querySelector('.count')?.textContent).toBe('1 posts selected');
  expect(header.indeterminate).toBe(true);
  expect(header.checked).toBe(false);
  expect(events.at(-1)).toEqual({ keys: ['p2'], all: false });
});

test('the header box checks the page, which offers every row of the list', () => {
  const { window, table, header, rows, events } = page();
  wireDataTables(window, table);
  toggle(window, header);
  expect(rows.every((row) => row.checked)).toBe(true);
  expect(header.indeterminate).toBe(false);
  expect((table.querySelector('.all') as HTMLElement).hidden).toBe(false);
  (table.querySelector('.all') as HTMLElement).click();
  expect(table.querySelector('.count')?.textContent).toBe('48 posts selected');
  expect((table.querySelector('.all') as HTMLElement).hidden).toBe(true);
  expect(events.at(-1)).toEqual({ keys: ['p1', 'p2', 'p3'], all: true });
  // Unchecking one row is no longer the whole list.
  toggle(window, rows[0] as HTMLInputElement);
  expect(table.querySelector('.count')?.textContent).toBe('2 posts selected');
  expect(events.at(-1)?.all).toBe(false);
});

test('clear unchecks every row, takes the bar away and gives the focus to the header box', () => {
  const { window, table, header, rows } = page();
  wireDataTables(window, table);
  toggle(window, header);
  (table.querySelector('.clear') as HTMLElement).click();
  expect(rows.some((row) => row.checked)).toBe(false);
  expect(table.hasAttribute('data-selecting')).toBe(false);
  expect(window.document.activeElement).toBe(header);
  // Unchecking the header box unchecks the page too.
  toggle(window, header);
  toggle(window, header);
  expect(rows.some((row) => row.checked)).toBe(false);
});

test('boxes checked by code are read on sync; a table without selection is left alone', () => {
  const { window, table, rows } = page();
  (rows[0] as HTMLInputElement).checked = true;
  syncSelection(window, table);
  expect(table.hasAttribute('data-selecting')).toBe(true);
  const plain = page('<div class="feitio-data-table"><table><tbody></tbody></table></div>');
  wireDataTables(plain.window, plain.window.document);
  expect(plain.events).toEqual([]);
});

test('a click elsewhere in the table or the bar changes nothing', () => {
  const { window, table, events } = page();
  wireDataTables(window, table);
  const before = events.length;
  (table.querySelector('.filters') as HTMLElement).click();
  table
    .querySelector('tbody td:not(.select)')
    ?.dispatchEvent(new (window as Window & typeof globalThis).Event('change', { bubbles: true }));
  expect(events.length).toBe(before);
});
