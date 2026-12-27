import { syncSelection } from './sync-selection.ts';

/** DataTables already wired: an Astro script and a React hook may both see one. */
const wired = new WeakSet<HTMLElement>();

/**
 * Wires every DataTable with selection under root (root itself too, when it is one), each only once,
 * by delegation, so rows a framework renders later are covered: the header box checks the page, each
 * row box its row, "Select all" takes every row of the list, and "Clear" unchecks them all and hands
 * the focus back to the header box (the bar it was in goes away).
 */
export function wireDataTables(window: Window, root: ParentNode): void {
  const own = 'matches' in root && (root as Element).matches('.feitio-data-table');
  const tables = [
    ...(own ? [root as HTMLElement] : []),
    ...root.querySelectorAll<HTMLElement>('.feitio-data-table'),
  ];
  for (const table of tables) {
    if (wired.has(table) || !table.querySelector('th.select')) continue;
    wired.add(table);
    function rows(): HTMLInputElement[] {
      return [
        ...table.querySelectorAll<HTMLInputElement>('tbody td.select input[type="checkbox"]'),
      ];
    }
    table.addEventListener('change', (event) => {
      const box = event.target as HTMLElement;
      if (!box.matches('input[type="checkbox"]') || !box.closest('.select')) return;
      if (box.closest('thead')) {
        const check = (box as HTMLInputElement).checked;
        for (const row of rows()) row.checked = check;
      }
      syncSelection(window, table);
    });
    table.addEventListener('click', (event) => {
      const button = (event.target as HTMLElement).closest('.selection button');
      if (!button) return;
      if (button.classList.contains('all')) {
        table.dataset.all = '';
        syncSelection(window, table);
      } else if (button.classList.contains('clear')) {
        for (const row of rows()) row.checked = false;
        syncSelection(window, table);
        table.querySelector<HTMLElement>('thead th.select input')?.focus();
      }
    });
    syncSelection(window, table);
  }
}
