import { wireGraphs } from './actions/wire-graphs.ts';

export { fillWords } from '../combobox/calculations/combobox-search.ts';
export type { GraphPickDetail } from './actions/wire-graphs.ts';
export { forceLayout, layoutRounds, type Point } from './calculations/force-layout.ts';
export {
  GROUP_COLORS,
  type GraphOptions,
  graphModel,
  hubsOf,
  localLayout,
  neighbourhood,
  neighbours,
  radiusFor,
} from './calculations/graph-model.ts';
export {
  fitView,
  groupAreas,
  nodeAt,
  nodeToward,
  type View,
  zoomAt,
} from './calculations/graph-view.ts';
export { seededRandom } from './calculations/seeded-random.ts';
export {
  GRAPH_WORDS,
  type GraphEdge,
  type GraphGroup,
  type GraphModel,
  type GraphNode,
  type GraphWords,
  type LegendGroup,
  type PlacedEdge,
  type PlacedNode,
} from './data/graph.ts';

/**
 * The NetworkGraphs of a page, or of a part of it (or one, given as root): the drawing on its canvas,
 * pan and zoom, hover, picking (feitio-graph-pick), the keyboard, the table switch and the local view.
 */
export function networkGraphs(window: Window, root: ParentNode = window.document): void {
  wireGraphs(window, root);
}
