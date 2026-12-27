import {
  fillWords,
  openIds,
  TREE_VIEW_WORDS,
  type TreeActivateDetail,
  type TreeNode,
  type TreeToggleDetail,
  type TreeViewNode,
  type TreeViewWords,
  tabStop,
  treeView,
} from '@feitio/vanilla/treeview/source';
import { type ReactElement, type ReactNode, useMemo, useRef, useState } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { useElementEvent } from './actions/use-element-event.ts';
import { wireTreeView } from './actions/wire.ts';
import { Icon } from './Icon.tsx';

export type { TreeNode, TreeViewWords };

export interface TreeProps {
  id: string;
  /** What the tree is, for screen readers ("Memory"). */
  label: string;
  nodes: TreeNode[];
  /** The id of the item on screen: marked, and its folders open. */
  current?: string;
  /** Only what matches, marked, with the folders that lead to it. */
  filter?: string;
  words?: Partial<TreeViewWords>;
  sprite?: string;
  /** A folder opened or closed. */
  onToggle?: (id: string, open: boolean) => void;
  /** An item that is not a link, picked with a click or Enter. */
  onSelect?: (id: string) => void;
}

interface Drawn {
  id: string;
  open: ReadonlySet<string>;
  stop?: string;
  said: TreeViewWords;
  sprite?: string;
}

function name(v: TreeViewNode): ReactNode {
  return (
    <span className="name" title={v.name}>
      {v.parts.map((p, i) =>
        // biome-ignore lint/suspicious/noArrayIndexKey: the pieces of one name, in order.
        p.mark ? <mark key={i}>{p.text}</mark> : p.text,
      )}
    </span>
  );
}

/**
 * A closed folder's items. On the server they wait in the template, as in the Astro tree, so a page
 * that is never hydrated opens them with the vanilla behavior. In the browser the template stays as
 * the server left it (React does not hydrate a template's content), and React's state draws the
 * items when the folder opens, so a closed folder costs nothing.
 */
function waiting(list: readonly TreeViewNode[], drawn: Drawn): ReactNode {
  if (typeof document === 'undefined') return <template>{rows(list, drawn)}</template>;
  // Empty, and never set again: React leaves alone what the server put in it.
  // biome-ignore lint/security/noDangerouslySetInnerHtml: an empty string, never anything from outside.
  return <template suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />;
}

function rows(list: readonly TreeViewNode[], drawn: Drawn): ReactNode {
  return list.map((v) => {
    const tabIndex = v.id === drawn.stop ? 0 : -1;
    const open = drawn.open.has(v.id);
    const emptyId = `${drawn.id}-${v.id}-empty`;
    let row: ReactNode;
    if (v.folder)
      row = (
        <div
          role="treeitem"
          className="row"
          aria-level={v.level}
          aria-expanded={open ? 'true' : 'false'}
          aria-current={v.current ? 'true' : undefined}
          aria-describedby={v.children.length === 0 ? emptyId : undefined}
          tabIndex={tabIndex}
          data-id={v.id}
        >
          <Icon name="chevron-right" sprite={drawn.sprite} />
          {name(v)}
          <span className="count">
            <span aria-hidden="true">{v.count}</span>
            <span className="feitio-visually-hidden">
              {fillWords(v.count === 1 ? drawn.said.item : drawn.said.items, {
                n: v.count ?? 0,
              })}
            </span>
          </span>
        </div>
      );
    else if (v.href)
      row = (
        <a
          role="treeitem"
          className="row"
          href={v.href}
          aria-level={v.level}
          aria-current={v.current ? 'page' : undefined}
          tabIndex={tabIndex}
          data-id={v.id}
        >
          {name(v)}
        </a>
      );
    else
      row = (
        <div
          role="treeitem"
          className="row"
          aria-level={v.level}
          aria-current={v.current ? 'true' : undefined}
          tabIndex={tabIndex}
          data-id={v.id}
        >
          {name(v)}
        </div>
      );
    let group: ReactNode = null;
    if (v.folder && v.children.length === 0)
      group = (
        // biome-ignore lint/a11y/useSemanticElements: the items of a tree's folder are a group of the tree.
        <ul role="group" hidden={!open}>
          <li role="none" className="empty" id={emptyId}>
            {v.empty ?? drawn.said.empty}
          </li>
        </ul>
      );
    else if (v.folder)
      group = open ? (
        // biome-ignore lint/a11y/useSemanticElements: the items of a tree's folder are a group of the tree.
        <ul role="group">{rows(v.children, drawn)}</ul>
      ) : (
        // biome-ignore lint/a11y/useSemanticElements: the items of a tree's folder are a group of the tree.
        <ul role="group" hidden>
          {waiting(v.children, drawn)}
        </ul>
      );
    return (
      <li role="none" key={v.id}>
        {row}
        {group}
      </li>
    );
  });
}

/**
 * Tree: folders and files, one under the other; a folder opens to show what it holds. A closed one
 * keeps its items in a template when rendered on the server (the vanilla behavior brings them in when
 * it opens, as in the Astro tree) and draws nothing of them in the browser, where the state draws
 * them on opening, so thousands of items stay light. One Tab stop: ↑ ↓ move, → opens or
 * enters, ← closes or goes up, Enter opens a folder or picks an item, letters jump to a name. The
 * folders that lead to `current` open. With `filter`, only what matches stays, marked, with the
 * folders that lead to it, open; a new filter or current starts the folders over.
 */
export function Tree({
  id,
  label,
  nodes,
  current,
  filter,
  words,
  sprite,
  onToggle,
  onSelect,
}: TreeProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useElementBehavior(ref, 'treeview', wireTreeView);
  const view = useMemo(() => treeView(nodes, { current, filter }), [nodes, current, filter]);
  const key = `${current ?? ''}\u0000${filter ?? ''}`;
  const [start, setStart] = useState(() => ({ key, open: new Set(openIds(view)) }));
  let open = start.open;
  if (start.key !== key) {
    open = new Set(openIds(view));
    setStart({ key, open });
  }
  // The Tab stop where it starts: afterwards the behavior moves it, and a new row is never one.
  const [stop] = useState(() => ({ key, id: tabStop(view, open) }));
  useElementEvent<TreeToggleDetail>(ref, 'feitio-treeview-toggle', (detail, event) => {
    event.preventDefault();
    setStart((was) => {
      const next = new Set(was.open);
      if (detail.open) next.add(detail.id);
      else next.delete(detail.id);
      return { key: was.key, open: next };
    });
    onToggle?.(detail.id, detail.open);
  });
  useElementEvent<TreeActivateDetail>(ref, 'feitio-treeview-activate', (detail) =>
    onSelect?.(detail.id),
  );
  const said = { ...TREE_VIEW_WORDS, ...words };
  const drawn: Drawn = {
    id,
    open,
    stop: stop.key === key ? stop.id : tabStop(view, open),
    said,
    sprite,
  };
  return (
    <div className="feitio-treeview" id={id} ref={ref}>
      {view.length ? (
        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: a tree is a list of items, and its behavior makes it interactive.
        <ul role="tree" aria-label={label}>
          {rows(view, drawn)}
        </ul>
      ) : (
        <p className="none">{fillWords(said.none, { query: (filter ?? '').trim() })}</p>
      )}
    </div>
  );
}
