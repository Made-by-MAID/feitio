import type { TreeNode } from '../data/tree-node.ts';
import { foldQuery, foldText } from './fold.ts';

/** A piece of a name: marked when it is what the filter matched. */
export interface NamePart {
  text: string;
  mark: boolean;
}

/** A row as the Tree draws it, with the items under it (a closed folder's too: they wait unseen). */
export interface TreeViewNode {
  id: string;
  name: string;
  parts: NamePart[];
  href?: string;
  /** 1 at the top. */
  level: number;
  folder: boolean;
  /** Open when it starts. */
  open: boolean;
  count?: number;
  current: boolean;
  empty?: string;
  children: TreeViewNode[];
}

/** Where a name matches the query, as pieces: every match marked, the folded way (no case, no accent). */
export function nameParts(name: string, query: string): NamePart[] {
  const q = foldQuery(query);
  if (!q) return [{ text: name, mark: false }];
  const { folded, from } = foldText(name);
  const parts: NamePart[] = [];
  let start = 0;
  let found = folded.indexOf(q);
  while (found >= 0) {
    const begin = from[found] as number;
    const endLetter = found + q.length;
    const end = endLetter < from.length ? (from[endLetter] as number) : name.length;
    if (begin > start) parts.push({ text: name.slice(start, begin), mark: false });
    parts.push({ text: name.slice(begin, end), mark: true });
    start = end;
    found = folded.indexOf(q, endLetter);
  }
  if (start < name.length) parts.push({ text: name.slice(start), mark: false });
  return parts;
}

/** Whether the item, or anything under it, is the one with this id. */
function holds(node: TreeNode, id: string | undefined): boolean {
  if (id === undefined) return false;
  return node.id === id || (node.children ?? []).some((child) => holds(child, id));
}

/** The files under a view node (itself, when it is one). */
function files(node: TreeViewNode): number {
  return node.folder ? node.children.reduce((sum, child) => sum + files(child), 0) : 1;
}

/** Whether anything under the item matches (the item itself not counted). */
function leadsToMatch(node: TreeNode, query: string): boolean {
  return (node.children ?? []).some(
    (child) => nameParts(child.name, query).some((p) => p.mark) || leadsToMatch(child, query),
  );
}

interface Context {
  current?: string;
  query: string;
}

function view(
  node: TreeNode,
  level: number,
  context: Context,
  inherited: boolean,
): TreeViewNode | undefined {
  const parts = nameParts(node.name, context.query);
  const matches = parts.some((p) => p.mark);
  const filtering = context.query !== '';
  const leads = filtering && leadsToMatch(node, context.query);
  if (filtering && !inherited && !matches && !leads) return undefined;
  const folder = node.children !== undefined;
  const children = (node.children ?? [])
    .map((child) => view(child, level + 1, context, inherited || matches))
    .filter((child): child is TreeViewNode => child !== undefined);
  const result: TreeViewNode = {
    id: node.id,
    name: node.name,
    parts,
    href: node.href,
    level,
    folder,
    open:
      folder &&
      ((Boolean(node.open) && !filtering) || holds(node, context.current) || leads || matches),
    current: node.id === context.current,
    empty: node.empty,
    children,
  };
  if (folder) result.count = filtering ? files(result) : (node.count ?? files(result));
  return result;
}

/**
 * The Tree as it starts. The folders that lead to the current item open, so it is in sight. With a
 * filter, only what matches stays, with the folders that lead to it (open) and, under a folder that
 * matches, all it holds; the matching letters are marked and the counts are of the files that stay.
 */
export function treeView(
  nodes: readonly TreeNode[],
  options: { current?: string; filter?: string } = {},
): TreeViewNode[] {
  const context: Context = { current: options.current, query: (options.filter ?? '').trim() };
  return nodes
    .map((node) => view(node, 1, context, false))
    .filter((node): node is TreeViewNode => node !== undefined);
}

/** The ids of the folders open at the start, for a framework that keeps them in its state. */
export function openIds(nodes: readonly TreeViewNode[]): string[] {
  return nodes.flatMap((node) => [...(node.open ? [node.id] : []), ...openIds(node.children)]);
}

/** The row that takes the Tab stop at first: the current one when in sight, else the first. */
export function tabStop(
  nodes: readonly TreeViewNode[],
  open: ReadonlySet<string>,
): string | undefined {
  function find(list: readonly TreeViewNode[]): string | undefined {
    for (const node of list) {
      if (node.current) return node.id;
      if (node.folder && open.has(node.id)) {
        const inside = find(node.children);
        if (inside) return inside;
      }
    }
    return undefined;
  }
  return find(nodes) ?? nodes[0]?.id;
}
