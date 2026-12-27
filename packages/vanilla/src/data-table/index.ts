import { syncSelection } from './actions/sync-selection.ts';
import { wireDataTables } from './actions/wire-data-tables.ts';

export { fillCount, tableSelection } from './calculations/table-selection.ts';

/**
 * The DataTables of a page: the row boxes, the header box, the selection bar in place of the filters,
 * and feitio-selection on each change. sync(table) brings one in line after code checks its boxes.
 */
export function dataTables(
  window: Window,
  root: ParentNode = window.document,
): { sync: (table: HTMLElement) => void } {
  wireDataTables(window, root);
  return { sync: (table) => syncSelection(window, table) };
}
