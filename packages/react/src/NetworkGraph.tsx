import {
  fillWords,
  GRAPH_WORDS,
  type GraphEdge,
  type GraphGroup,
  type GraphNode,
  type GraphPickDetail,
  type GraphWords,
  graphModel,
} from '@feitio/vanilla/graph/source';
import { type ReactElement, useMemo, useRef } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { useElementEvent } from './actions/use-element-event.ts';
import { wireNetworkGraph } from './actions/wire.ts';
import { Icon } from './Icon.tsx';

export type { GraphEdge, GraphGroup, GraphNode, GraphPickDetail, GraphWords };

export interface NetworkGraphProps {
  id: string;
  /** What the drawing shows, for screen readers ("The memory's notes"). */
  label: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  /** The groups' names, in the order of their colours. */
  groups?: GraphGroup[];
  /** force: by the links; given: where each node's x and y put it. */
  layout?: 'force' | 'given';
  /** The force layout's seed: another seed, another (stable) drawing. */
  seed?: number;
  /** The local view: this node and those up to depth (1 to 3) links away. */
  focus?: string;
  depth?: 1 | 2 | 3;
  /** Draws each group as a soft area with its name (for a map by meaning). */
  areas?: boolean;
  /** The node picked at first. */
  picked?: string;
  words?: Partial<GraphWords>;
  sprite?: string;
  /** A node picked (its id, name and group), or the pick undone (an empty id). */
  onPick?: (detail: GraphPickDetail) => void;
}

/**
 * NetworkGraph: things and the links between them, drawn on a canvas. Laid out by the links (seeded,
 * stable) or where each node is given; coloured by group with a legend, sized by links, names only
 * for the hubs, the picked one and its neighbours. Drag the background (or a node, whose neighbours
 * follow), wheel, pinch, + and −, Fit; a click or Enter picks, Esc unpicks; the arrows go to the
 * nearest neighbour. The view eases and the nodes settle, unless the page asks for reduced motion.
 * The same nodes and links as tables for screen readers, and behind "Show as a table".
 */
export function NetworkGraph({
  id,
  label,
  nodes,
  edges,
  groups,
  layout = 'force',
  seed = 1,
  focus,
  depth = 1,
  areas,
  picked,
  words,
  sprite,
  onPick,
}: NetworkGraphProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useElementBehavior(ref, 'network-graph', wireNetworkGraph);
  useElementEvent<GraphPickDetail>(ref, 'feitio-graph-pick', (detail) => onPick?.(detail));
  const said = { ...GRAPH_WORDS, ...words };
  const model = useMemo(
    () => graphModel(nodes, edges, { groups, layout, seed, focus, depth }),
    [nodes, edges, groups, layout, seed, focus, depth],
  );
  const names = new Map(model.nodes.map((n) => [n.id, n.label]));
  const help = fillWords(said.help, {
    nodes: model.nodes.filter((n) => n.shown).length,
    edges: model.edges.filter((e) => e.shown).length,
  });
  return (
    // biome-ignore lint/a11y/useSemanticElements: a group of a drawing, its controls and its tables, not a form's fieldset.
    <div
      className="feitio-graph"
      id={id}
      role="group"
      aria-label={label}
      ref={ref}
      data-layout={layout === 'given' ? 'given' : undefined}
      data-seed={seed}
      data-focus={focus}
      data-depth={focus ? depth : undefined}
      data-areas={areas ? '' : undefined}
      data-picked={picked}
      data-help={said.help}
      data-node={said.node}
      data-about={said.about}
      data-picked-words={said.picked}
      data-unpicked={said.unpicked}
      data-no-group={said.noGroup}
    >
      <div className="stage">
        {/* biome-ignore lint/a11y/noInteractiveElementToNoninteractiveRole: an application: the drawing has its own keyboard (arrows, Enter, Esc). */}
        <canvas
          tabIndex={0}
          role="application"
          aria-roledescription="graph"
          aria-label={label}
          aria-describedby={`${id}-help`}
        />
        <div className="tip" aria-hidden="true" hidden>
          <strong />
          <span />
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a group of buttons, not a form. */}
        <div className="zoom" role="group" aria-label={said.zoom}>
          <button
            type="button"
            className="feitio-button"
            data-size="small"
            data-zoom="in"
            aria-label={said.zoomIn}
          >
            <Icon name="plus" sprite={sprite} />
          </button>
          <button
            type="button"
            className="feitio-button"
            data-size="small"
            data-zoom="out"
            aria-label={said.zoomOut}
          >
            <Icon name="minus" sprite={sprite} />
          </button>
          <button type="button" className="feitio-button" data-size="small" data-zoom="fit">
            {said.fit}
          </button>
        </div>
      </div>
      <p className="feitio-visually-hidden" id={`${id}-help`}>
        {help}
      </p>
      <p className="feitio-visually-hidden" role="status" data-now="" />
      <div className="foot">
        {model.groups.length > 0 && (
          <ul className="legend" aria-label={said.legend}>
            {model.groups.map((g) => (
              <li key={g.id} data-group={g.id} data-label={g.label}>
                <span className="dot" data-color={g.color} aria-hidden="true" />
                {g.label} <span className="n">{g.count}</span>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          className="feitio-button"
          data-size="small"
          data-table-switch=""
          data-table-words={said.table}
          data-drawing-words={said.drawing}
          aria-controls={`${id}-tables`}
        >
          {said.table}
        </button>
      </div>
      <div className="tables" id={`${id}-tables`}>
        <table className="feitio-table">
          <caption>{said.nodes}</caption>
          <thead>
            <tr>
              <th scope="col">{said.name}</th>
              <th scope="col">{said.group}</th>
              <th scope="col" data-align="end">
                {said.links}
              </th>
            </tr>
          </thead>
          <tbody data-nodes="">
            {model.nodes.map((n) => (
              <tr
                key={n.id}
                data-id={n.id}
                data-group={n.group}
                data-color={n.color}
                data-x={n.x}
                data-y={n.y}
                data-lx={n.lx}
                data-ly={n.ly}
                data-r={n.r}
                data-degree={n.degree}
                data-hub={n.hub ? '' : undefined}
                hidden={!n.shown}
              >
                <th scope="row">{n.href ? <a href={n.href}>{n.label}</a> : n.label}</th>
                <td>{n.groupLabel || said.noGroup}</td>
                <td data-align="end">{n.degree}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <table className="feitio-table">
          <caption>{said.edges}</caption>
          <thead>
            <tr>
              <th scope="col">{said.from}</th>
              <th scope="col">{said.to}</th>
              <th scope="col">{said.kind}</th>
            </tr>
          </thead>
          <tbody data-edges="">
            {model.edges.map((e, i) => (
              <tr
                // biome-ignore lint/suspicious/noArrayIndexKey: two nodes may be linked twice; the order is the key.
                key={i}
                data-from={e.from}
                data-to={e.to}
                data-kind={e.kind}
                hidden={!e.shown}
              >
                <td>{names.get(e.from)}</td>
                <td>{names.get(e.to)}</td>
                <td>{e.kind === 'suggestion' ? said.suggestion : said.link}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
