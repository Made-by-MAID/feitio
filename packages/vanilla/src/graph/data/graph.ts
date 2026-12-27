/** A thing in the graph: a note, a person, a skill. */
export interface GraphNode {
  id: string;
  /** Its name, as people read it. */
  label: string;
  /** The group it belongs to (a note's folder): its colour and its place in the legend. */
  group?: string;
  /** Its place, for a layout by given positions (a map by meaning). */
  x?: number;
  y?: number;
  /** Where its name leads in the table (its page). */
  href?: string;
}

/** A line between two things: a link, or a suggestion (dashed) not made yet. */
export interface GraphEdge {
  from: string;
  to: string;
  kind?: 'link' | 'suggestion';
}

/** A group's name, when it is not its id; the order of the groups gives their colours. */
export interface GraphGroup {
  id: string;
  label?: string;
}

/** A node as the graph draws it: placed, coloured, sized, and whether it shows. */
export interface PlacedNode {
  id: string;
  label: string;
  group: string;
  /** The group's name, as the legend and the table say it. */
  groupLabel: string;
  /** The group's colour, 1 to 6 (the --feitio-color-group-N tokens), 0 without a group. */
  color: number;
  x: number;
  y: number;
  /** Its place in the local view, laid out by the view's own links (force layout only). */
  lx?: number;
  ly?: number;
  /** How many links it has (suggestions do not count). */
  degree: number;
  /** Its radius, from its links. */
  r: number;
  /** One of the most linked: its name is always drawn. */
  hub: boolean;
  /** Inside the local view (always, with no local view). */
  shown: boolean;
  href?: string;
}

export interface PlacedEdge {
  from: string;
  to: string;
  kind: 'link' | 'suggestion';
  shown: boolean;
}

export interface LegendGroup {
  id: string;
  label: string;
  color: number;
  count: number;
}

/** What a NetworkGraph draws and lists. */
export interface GraphModel {
  nodes: PlacedNode[];
  edges: PlacedEdge[];
  groups: LegendGroup[];
}

/**
 * What a NetworkGraph says, in Portuguese unless the page gives its own words. Blanks: {name},
 * {group}, {n}, {nodes} and {edges}.
 */
export interface GraphWords {
  /** How to use it, for screen readers and as the drawing's description. */
  help: string;
  /** A node, focused or picked: its name, group and links. */
  node: string;
  /** A node's group and links, under its name in the hover label. */
  about: string;
  picked: string;
  unpicked: string;
  zoom: string;
  zoomIn: string;
  zoomOut: string;
  fit: string;
  legend: string;
  /** The switch: to the tables, and back to the drawing while they are shown. */
  table: string;
  drawing: string;
  /** The tables' captions and columns. */
  nodes: string;
  edges: string;
  name: string;
  group: string;
  links: string;
  from: string;
  to: string;
  kind: string;
  link: string;
  suggestion: string;
  /** A node with no group. */
  noGroup: string;
}

export const GRAPH_WORDS: GraphWords = {
  help: '{nodes} itens e {edges} ligações. Tab entra no desenho; as setas vão ao vizinho mais perto, Enter escolhe, Esc desfaz a escolha. Arraste para mover, roda ou pinça para o zoom.',
  node: '{name}, {group}, {n} ligações',
  about: '{group} · {n} ligações',
  picked: 'Escolhido: {name}',
  unpicked: 'Nada escolhido',
  zoom: 'Zoom',
  zoomIn: 'Aproximar',
  zoomOut: 'Afastar',
  fit: 'Ver tudo',
  legend: 'Grupos',
  table: 'Ver como tabela',
  drawing: 'Ver como desenho',
  nodes: 'Itens',
  edges: 'Ligações',
  name: 'Item',
  group: 'Grupo',
  links: 'Ligações',
  from: 'De',
  to: 'Para',
  kind: 'Tipo',
  link: 'ligação',
  suggestion: 'sugestão',
  noGroup: 'sem grupo',
};
