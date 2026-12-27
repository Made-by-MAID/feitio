import { type ReactElement, type ReactNode, useEffect, useRef } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { wireDataTable } from './actions/wire.ts';
import { Menu, type MenuItem } from './Menu.tsx';
import { Skeleton } from './Skeleton.tsx';

export interface DataTableRow {
  /** The row's key: the value its box carries, and what feitio-selection lists. */
  key: string;
  /** The row's name, for its box and its menu's words. */
  name: string;
  /** One cell per column; the first one is the link to the row's page. */
  cells: ReactNode[];
  /** The row's menu (···); none, or empty, and the row has no button. */
  menu?: MenuItem[];
}

export interface DataTableProps {
  id: string;
  /** The table's title, shown above it; it names the scrolling region. */
  caption?: string;
  /** The table's name for a screen reader when it has no caption (the first column's by default). */
  label?: string;
  columns: { label: string; align?: 'end' }[];
  rows: DataTableRow[];
  /**
   * ready (the rows); loading (the same columns, in skeleton); empty (it never had anything); filtered
   * (empty because of the filters); failed (what happened, try again, the filters kept).
   */
  state?: 'ready' | 'loading' | 'empty' | 'filtered' | 'failed';
  /** What an empty, filtered or failed table says. */
  message?: { title: string; text?: string };
  /** The one button under the message: start, clear the filters, try again. */
  next?: ReactNode;
  /** How many skeleton rows while it loads. */
  loadingRows?: number;
  loadingLabel?: string;
  /** The rows have a menu (···) in a last column, kept in every state so the columns never move. */
  menus?: boolean;
  /** "{name}": the menu button's name, the row's name in it. */
  menuLabel?: string;
  /** The menus column's name, for a screen reader. */
  menusLabel?: string;
  /** Boxes to select rows, and the selection bar. */
  selectable?: boolean;
  /** How many rows the list has in all its pages, to offer them all once the page is selected. */
  total?: number;
  /** "{n}": how many and of what ("{n} posts selected"). */
  selectedLabel?: string;
  /** "{n}": the offer to select every row of the list ("Select all {n}"). */
  selectAllLabel?: string;
  selectPageLabel?: string;
  /** "{name}": a row's box ("Select {name}"). */
  selectRowLabel?: string;
  clearLabel?: string;
  /** The selection bar's name, for a screen reader. */
  selectionLabel?: string;
  /** What is selected, on each change: the keys on this page, and whether every row of the list is. */
  onSelectionChange?: (selection: { keys: string[]; all: boolean }) => void;
  /** The filters, above the table; the selection bar takes their place while something is selected. */
  filters?: ReactNode;
  /** The views of the list (a SegmentedControl: Table, Board), left of the row under the filters. */
  views?: ReactNode;
  /** What the list adds up to, right of the views. */
  summary?: ReactNode;
  /** The batch actions, in the selection bar: each acts on every selected row. */
  actions?: ReactNode;
  sprite?: string;
  /** Under the table: its Pagination. */
  children?: ReactNode;
}

function given(node: ReactNode): boolean {
  return node != null && node !== false && !(typeof node === 'string' && node.trim() === '');
}

/**
 * DataTable: many things of one kind, built on Table, every state inside it (loading, empty, empty by
 * filters, failed); the row's name links to its page, the rest goes in its menu. With selectable, the
 * selection bar takes the filters' place while rows are selected. On a phone, cards, with no boxes.
 */
export function DataTable({
  id,
  caption,
  label,
  columns,
  rows,
  state = 'ready',
  message,
  next,
  loadingRows = 3,
  loadingLabel = 'Carregando…',
  menus = false,
  menuLabel = 'Mais: {name}',
  menusLabel = 'Ações',
  selectable = false,
  total,
  selectedLabel = '{n} selecionados',
  selectAllLabel = 'Selecionar todos os {n}',
  selectPageLabel = 'Selecionar todos desta página',
  selectRowLabel = 'Selecionar {name}',
  clearLabel = 'Limpar a seleção',
  selectionLabel = 'Seleção',
  onSelectionChange,
  filters,
  views,
  summary,
  actions,
  sprite,
  children,
}: DataTableProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useElementBehavior(ref, 'data-table', wireDataTable);
  useEffect(() => {
    const element = ref.current;
    if (!element || !onSelectionChange) return;
    function changed(event: Event): void {
      onSelectionChange?.((event as CustomEvent<{ keys: string[]; all: boolean }>).detail);
    }
    element.addEventListener('feitio-selection', changed);
    return () => element.removeEventListener('feitio-selection', changed);
  }, [onSelectionChange]);
  const cap = `${id}-cap`;
  const showRows = state === 'ready' && rows.length > 0;
  const span = columns.length + (selectable ? 1 : 0) + (menus ? 1 : 0);
  const named = (template: string, name: string) => template.replaceAll('{name}', name);
  return (
    <div
      className="feitio-data-table"
      id={id}
      data-state={state}
      data-total={selectable && total !== undefined ? total : undefined}
      ref={ref}
    >
      {given(filters) && <div className="filters">{filters}</div>}
      {selectable && (
        // biome-ignore lint/a11y/useSemanticElements: the same HTML as the Astro DataTable; a fieldset is for form fields.
        <div className="selection" role="group" aria-label={selectionLabel}>
          <span className="count" aria-live="polite" data-label={selectedLabel} />
          {given(actions) && actions}
          {total !== undefined && (
            <button type="button" className="feitio-button all" data-size="small" hidden>
              {selectAllLabel.replaceAll('{n}', String(total))}
            </button>
          )}
          <button type="button" className="feitio-button clear" data-size="small">
            {clearLabel}
          </button>
        </div>
      )}
      {(given(views) || given(summary)) && (
        <div className="views">
          {given(views) && views}
          {given(summary) && <p className="summary">{summary}</p>}
        </div>
      )}
      <div className="feitio-table-frame">
        {/* biome-ignore lint/a11y/useSemanticElements: the same HTML as the Astro Table. */}
        <div
          className="feitio-table-scroll"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a table that scrolls sideways must be reachable by keyboard.
          tabIndex={0}
          role="region"
          aria-labelledby={caption ? cap : undefined}
          aria-label={caption ? undefined : (label ?? columns[0]?.label)}
        >
          <table className="feitio-table" aria-busy={state === 'loading' ? 'true' : undefined}>
            {caption && <caption id={cap}>{caption}</caption>}
            <thead>
              <tr>
                {selectable && (
                  <th scope="col" className="select">
                    {showRows ? (
                      <label>
                        <input type="checkbox" />
                        <span className="feitio-visually-hidden">{selectPageLabel}</span>
                      </label>
                    ) : (
                      <span className="feitio-visually-hidden">{selectPageLabel}</span>
                    )}
                  </th>
                )}
                {columns.map((c) => (
                  <th scope="col" data-align={c.align} key={c.label}>
                    {c.label}
                  </th>
                ))}
                {menus && (
                  <th scope="col" className="menu">
                    <span className="feitio-visually-hidden">{menusLabel}</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {state === 'loading' ? (
                Array.from({ length: loadingRows }, (_, r) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: skeleton rows have no id of their own.
                  <tr className="loading" key={r}>
                    {selectable && <td className="select" />}
                    {columns.map((c, i) => (
                      <td
                        className={i === 0 ? 'title' : undefined}
                        data-label={i === 0 ? undefined : c.label}
                        key={c.label}
                      >
                        <Skeleton
                          lines={1}
                          size="small"
                          label={r === 0 && i === 0 ? loadingLabel : ''}
                        />
                      </td>
                    ))}
                    {menus && <td className="menu" />}
                  </tr>
                ))
              ) : showRows ? (
                rows.map((row) => (
                  <tr key={row.key}>
                    {selectable && (
                      <td className="select">
                        <input
                          type="checkbox"
                          value={row.key}
                          aria-label={named(selectRowLabel, row.name)}
                        />
                      </td>
                    )}
                    {row.cells.map((cell, i) =>
                      i === 0 ? (
                        // biome-ignore lint/suspicious/noArrayIndexKey: one cell per column, in order.
                        <td className="title" key={i}>
                          {cell}
                        </td>
                      ) : (
                        <td
                          data-align={columns[i]?.align}
                          data-label={columns[i]?.label}
                          // biome-ignore lint/suspicious/noArrayIndexKey: one cell per column, in order.
                          key={i}
                        >
                          {cell}
                        </td>
                      ),
                    )}
                    {menus && (
                      <td className="menu">
                        {row.menu && row.menu.length > 0 && (
                          <Menu
                            id={`${id}-${row.key}`}
                            label={named(menuLabel, row.name)}
                            icon="more"
                            size="small"
                            items={row.menu}
                            sprite={sprite}
                          />
                        )}
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr className="message">
                  <td className="state" colSpan={span}>
                    <div className="what" role={state === 'failed' ? 'alert' : undefined}>
                      {message && <strong>{message.title}</strong>}
                      {message?.text && <p>{message.text}</p>}
                      {given(next) && next}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {children}
    </div>
  );
}
