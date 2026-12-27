/** A node as the drawing holds it, read from its row in the table. */
export interface DrawnNode {
  id: string;
  label: string;
  group: string;
  groupLabel: string;
  color: number;
  x: number;
  y: number;
  r: number;
  degree: number;
  hub: boolean;
  shown: boolean;
}

/** A line as the drawing holds it, read from its row in the table. */
export interface DrawnEdge {
  from: string;
  to: string;
  kind: 'link' | 'suggestion';
  shown: boolean;
}

/**
 * The graph a NetworkGraph's tables hold: the tables are the one source, so what is drawn is what a
 * screen reader hears.
 */
export function readGraph(graph: HTMLElement): { nodes: DrawnNode[]; edges: DrawnEdge[] } {
  const nodes = [...graph.querySelectorAll<HTMLElement>('[data-nodes] > tr')].map((row) => ({
    id: row.dataset.id ?? '',
    label: row.querySelector('th')?.textContent ?? '',
    group: row.dataset.group ?? '',
    groupLabel: row.querySelector('td')?.textContent ?? '',
    color: Number(row.dataset.color) || 0,
    // In a local view laid out by its own links, its place there.
    x: Number(row.dataset.lx ?? row.dataset.x) || 0,
    y: Number(row.dataset.ly ?? row.dataset.y) || 0,
    r: Number(row.dataset.r) || 3,
    degree: Number(row.dataset.degree) || 0,
    hub: row.hasAttribute('data-hub'),
    shown: !row.hidden,
  }));
  const edges = [...graph.querySelectorAll<HTMLElement>('[data-edges] > tr')].map(
    (row): DrawnEdge => ({
      from: row.dataset.from ?? '',
      to: row.dataset.to ?? '',
      kind: row.dataset.kind === 'suggestion' ? 'suggestion' : 'link',
      shown: !row.hidden,
    }),
  );
  return { nodes, edges };
}
