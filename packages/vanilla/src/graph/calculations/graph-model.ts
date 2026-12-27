import type {
  GraphEdge,
  GraphGroup,
  GraphModel,
  GraphNode,
  LegendGroup,
  PlacedEdge,
} from '../data/graph.ts';
import { forceLayout, type Point } from './force-layout.ts';

/** How many colours there are for groups (the --feitio-color-group-N tokens). */
export const GROUP_COLORS = 6;

/** A dot's radius from its links: bigger for more, never too big. */
export function radiusFor(degree: number): number {
  return Math.min(14, Math.round((3 + 1.5 * Math.sqrt(degree)) * 10) / 10);
}

/** The nodes linked to each node, both ways. */
export function neighbours(edges: { from: string; to: string }[]): Map<string, Set<string>> {
  const near = new Map<string, Set<string>>();
  for (const { from, to } of edges) {
    if (from === to) continue;
    near.set(from, (near.get(from) ?? new Set()).add(to));
    near.set(to, (near.get(to) ?? new Set()).add(from));
  }
  return near;
}

/** The node and those up to `depth` links away from it (the local view). */
export function neighbourhood(
  near: Map<string, Set<string>>,
  focus: string,
  depth: number,
): Set<string> {
  const seen = new Set([focus]);
  let ring = [focus];
  for (let step = 0; step < depth; step += 1) {
    const next: string[] = [];
    for (const id of ring)
      for (const other of near.get(id) ?? [])
        if (!seen.has(other)) {
          seen.add(other);
          next.push(other);
        }
    ring = next;
  }
  return seen;
}

/**
 * The hubs: the most linked of the nodes in view, whose names are always drawn. A small view (24 or
 * fewer) names every node; otherwise one in sixty, from 3 to 12, and never one with no link.
 */
export function hubsOf(nodes: { id: string; degree: number }[]): Set<string> {
  if (nodes.length <= 24) return new Set(nodes.map((n) => n.id));
  const count = Math.max(3, Math.min(12, Math.round(nodes.length / 60)));
  return new Set(
    [...nodes]
      .filter((n) => n.degree > 0)
      .sort((a, b) => b.degree - a.degree || a.id.localeCompare(b.id))
      .slice(0, count)
      .map((n) => n.id),
  );
}

/** The places of the nodes inside a local view, laid out by their own links. */
export function localLayout(
  nodes: { id: string }[],
  edges: { from: string; to: string }[],
  inside: Set<string>,
  seed?: number,
): Map<string, Point> {
  return forceLayout(
    nodes.filter((n) => inside.has(n.id)).map((n) => n.id),
    edges.filter((e) => inside.has(e.from) && inside.has(e.to)),
    seed,
  );
}

/** Options of a graph's model. */
export interface GraphOptions {
  /** The groups, in the order of their colours, with their names; others follow as they appear. */
  groups?: GraphGroup[];
  /** force: placed by the links; given: by each node's x and y. */
  layout?: 'force' | 'given';
  /** The seed of the force layout. */
  seed?: number;
  /** The local view: this node and those up to depth links away (1 to 3). */
  focus?: string;
  depth?: number;
}

/**
 * Everything a NetworkGraph draws and lists, the same on the server and in the browser: each node
 * placed (by its links, or where it was given), coloured by its group, sized by its links, the hubs,
 * the local view, and the legend. Links to a node that is not there, and links of a node to itself,
 * are left out.
 */
export function graphModel(
  nodes: GraphNode[],
  edges: GraphEdge[],
  options: GraphOptions = {},
): GraphModel {
  const ids = new Set(nodes.map((n) => n.id));
  const kept = edges.filter((e) => ids.has(e.from) && ids.has(e.to) && e.from !== e.to);
  const links = kept.filter((e) => e.kind !== 'suggestion');
  const near = neighbours(links);
  const all = neighbours(kept);
  const order = [
    ...(options.groups ?? []).map((g) => g.id),
    ...nodes.flatMap((n) => (n.group ? [n.group] : [])),
  ].filter((g, i, list) => list.indexOf(g) === i);
  const names = new Map((options.groups ?? []).map((g) => [g.id, g.label ?? g.id]));
  const colorOf = (group: string | undefined): number =>
    group ? (order.indexOf(group) % GROUP_COLORS) + 1 : 0;
  const local =
    options.focus && ids.has(options.focus)
      ? neighbourhood(all, options.focus, Math.max(1, Math.min(3, options.depth ?? 1)))
      : undefined;
  const given = options.layout === 'given';
  const placed = given
    ? new Map(nodes.map((n) => [n.id, { x: n.x ?? 0, y: n.y ?? 0 }]))
    : forceLayout(
        nodes.map((n) => n.id),
        kept,
        options.seed,
      );
  // The local view by links gets a layout of its own: a few nodes, spread out around the one.
  const localPlaces = local && !given ? localLayout(nodes, kept, local, options.seed) : undefined;
  const sized = nodes.map((n) => ({ id: n.id, degree: near.get(n.id)?.size ?? 0 }));
  const hubs = hubsOf(sized.filter((n) => !local || local.has(n.id)));
  const groups: LegendGroup[] = order
    .map((id) => ({
      id,
      label: names.get(id) ?? id,
      color: colorOf(id),
      count: nodes.filter((n) => n.group === id && (!local || local.has(n.id))).length,
    }))
    .filter((g) => g.count > 0);
  return {
    nodes: nodes.map((n, i) => {
      const degree = sized[i]?.degree ?? 0;
      const at = placed.get(n.id) ?? { x: 0, y: 0 };
      const localAt = localPlaces?.get(n.id);
      return {
        id: n.id,
        label: n.label,
        group: n.group ?? '',
        groupLabel: n.group ? (names.get(n.group) ?? n.group) : '',
        color: colorOf(n.group),
        x: at.x,
        y: at.y,
        ...(localAt ? { lx: localAt.x, ly: localAt.y } : {}),
        degree,
        r: radiusFor(degree),
        hub: hubs.has(n.id),
        shown: !local || local.has(n.id),
        ...(n.href ? { href: n.href } : {}),
      };
    }),
    edges: kept.map(
      (e): PlacedEdge => ({
        from: e.from,
        to: e.to,
        kind: e.kind ?? 'link',
        shown: !local || (local.has(e.from) && local.has(e.to)),
      }),
    ),
    groups,
  };
}
