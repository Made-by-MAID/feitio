import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode, Paint, TextNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { drawnPath } from '../feedback-status/drawn-path.ts';
import { mixPaint } from '../feedback-status/mix-paint.ts';

type GraphNode = { id: string; group: number; x: number; y: number };
type GraphEdge = { from: string; to: string; suggestion?: boolean };

/** A small graph laid out by hand where the force layout would put it: three groups, two hubs. */
const groups = ['Design', 'Agents', 'Writing'];
const nodes: readonly GraphNode[] = [
  { id: 'Feitio', group: 1, x: 250, y: 150 },
  { id: 'Tokens', group: 1, x: 150, y: 90 },
  { id: 'Icons', group: 1, x: 130, y: 205 },
  { id: 'Penpot', group: 1, x: 330, y: 235 },
  { id: 'MAID', group: 2, x: 430, y: 125 },
  { id: 'Discord', group: 2, x: 545, y: 95 },
  { id: 'Memory', group: 2, x: 560, y: 195 },
  { id: 'Tasks', group: 2, x: 455, y: 240 },
  { id: 'Posts', group: 3, x: 340, y: 55 },
  { id: 'LinkedIn', group: 3, x: 215, y: 35 },
  { id: 'Drafts', group: 3, x: 55, y: 140 },
];
const edges: readonly GraphEdge[] = [
  { from: 'Feitio', to: 'Tokens' },
  { from: 'Feitio', to: 'Icons' },
  { from: 'Feitio', to: 'Penpot' },
  { from: 'Feitio', to: 'MAID' },
  { from: 'Feitio', to: 'Posts' },
  { from: 'Tokens', to: 'Icons' },
  { from: 'Tokens', to: 'Drafts' },
  { from: 'MAID', to: 'Discord' },
  { from: 'MAID', to: 'Memory' },
  { from: 'MAID', to: 'Tasks' },
  { from: 'MAID', to: 'Posts' },
  { from: 'Memory', to: 'Tasks' },
  { from: 'Posts', to: 'LinkedIn' },
  { from: 'Penpot', to: 'Memory', suggestion: true },
];

const stage = { width: 640, height: 288 };
const picked = 'MAID';

export function degreeOf(id: string): number {
  return edges.filter((e) => e.from === id || e.to === id).length;
}

/** A dot's radius from its links (graph-model's radiusFor), at the view's own scale. */
export function radiusOf(id: string): number {
  return Math.min(14, Math.round((3 + 1.5 * Math.sqrt(degreeOf(id))) * 10) / 10);
}

function nodeOf(id: string): GraphNode {
  return nodes.find((n) => n.id === id) as GraphNode;
}

function near(id: string): Set<string> {
  return new Set(edges.flatMap((e) => (e.from === id ? [e.to] : e.to === id ? [e.from] : [])));
}

/** A ring around a dot: a line of `width` at `gap` past its edge. */
function ring(key: string, node: GraphNode, paint: Paint, width: number, gap: number): FrameNode {
  const r = radiusOf(node.id) + gap;
  const round = px(r);
  return frame(key, key, [], {
    h: 'fix',
    v: 'fix',
    width: 2 * r,
    height: 2 * r,
    at: { x: node.x - r, y: node.y - r },
    stroke: { paint, width: px(width), style: 'solid', align: 'center' },
    radius: [round, round, round, round],
  });
}

/** What the canvas draws: the lines (the picked one's in ink), the dots (the rest dimmed), the rings and the names. */
function drawing(theme: Theme, state: string, width: number, height: number): FrameNode {
  const chosen = state === 'picked' ? picked : undefined;
  const around = chosen ? near(chosen) : new Set<string>();
  const lit = (id: string) => !chosen || id === chosen || around.has(id);
  const lines = edges.map((edge, i) => {
    const a = nodeOf(edge.from);
    const b = nodeOf(edge.to);
    const touching = chosen !== undefined && (edge.from === chosen || edge.to === chosen);
    const paint = edge.suggestion
      ? mixPaint(theme.color('accent-strong'), chosen ? 0.25 : 0.9)
      : touching
        ? theme.color('text')
        : mixPaint(theme.color('text-soft'), chosen ? 0.12 : 0.4);
    const path = drawnPath(
      `edge-${i}`,
      `M${a.x} ${a.y} L${b.x} ${b.y}`,
      paint,
      edge.suggestion || touching ? 1.5 : 1,
    );
    return edge.suggestion
      ? {
          ...path,
          stroke: { ...(path.stroke as NonNullable<typeof path.stroke>), style: 'dashed' as const },
        }
      : path;
  });
  const dots: DesignNode[] = [...nodes]
    .sort((a, b) => Number(lit(a.id)) - Number(lit(b.id)))
    .map((node) => {
      const r = radiusOf(node.id);
      return {
        kind: 'ellipse',
        key: `dot-${node.id}`,
        name: node.id,
        h: 'fix',
        v: 'fix',
        width: 2 * r,
        height: 2 * r,
        at: { x: node.x - r, y: node.y - r },
        fill: theme.color(`group-${node.group}`),
        ...(lit(node.id) ? {} : { opacity: 0.2 }),
      };
    });
  const rings: DesignNode[] = [
    ...(chosen ? [ring('picked', nodeOf(chosen), theme.color('text'), 2, 2)] : []),
    ...(state === 'focus' ? [ring('focused', nodeOf('Feitio'), theme.color('accent'), 3, 5)] : []),
  ];
  // Names: the picked one and its neighbours, then the hubs (four links or more) that are lit.
  const named = nodes.filter(
    (n) => (chosen && (n.id === chosen || around.has(n.id))) || (degreeOf(n.id) >= 4 && lit(n.id)),
  );
  const size = 0.8 * theme.num('font-size.small').value;
  const style = { ...theme.text('ui-small-bold', 'text'), size, typography: undefined };
  const names: TextNode[] = named.map((n) =>
    text(`name-${n.id}`, n.id, style, {
      at: { x: n.x + radiusOf(n.id) + 3, y: n.y - (size * style.lineHeight) / 2 },
    }),
  );
  return frame('drawing', 'canvas', [...lines, ...dots, ...rings, ...names], {
    h: 'fill',
    v: 'fix',
    width,
    height,
    pinBottom: true,
    // The canvas's focus ring is drawn inside it (outline-offset: -focus.width).
    ...(state === 'focus'
      ? {
          stroke: {
            paint: theme.color('accent'),
            width: theme.num('focus.width'),
            style: 'solid' as const,
            align: 'inner' as const,
          },
        }
      : {}),
  });
}

/** A small Feitio button (data-size="small"): an icon or a word, on the raised paper. */
function smallButton(theme: Theme, key: string, content: DesignNode): FrameNode {
  const block = theme.num('control.padding-block-small');
  const inline = theme.num('control.padding-inline-small');
  const border = theme.num('border.width').value;
  return frame(key, 'Button', [content], {
    layout: flex('row', theme.num('space.1'), [block, inline, block, inline], {
      align: 'center',
      justify: 'center',
    }),
    minH: theme.num('control.min-size-small').value - 2 * border,
    margin: [border, border, border, border],
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('text')),
    radius: corners(theme),
  });
}

function networkGraph(theme: Theme, icons: ReadonlyMap<string, Icon>, state: string): FrameNode {
  const border = theme.num('border.width').value;
  const inner = { width: stage.width - 2 * border, height: stage.height - 2 * border };
  const label = theme.text('ui-small-bold', 'text');
  const iconSize = 1.1 * label.size;
  const zoom = frame(
    'zoom',
    'zoom',
    [
      smallButton(
        theme,
        'in',
        iconDesign(icons.get('plus') as Icon, iconSize, theme.color('text'), { instance: true }),
      ),
      smallButton(
        theme,
        'out',
        iconDesign(icons.get('minus') as Icon, iconSize, theme.color('text'), { instance: true }),
      ),
      smallButton(theme, 'fit', text('label', 'Fit', label)),
    ],
    // The gap between the buttons, less the room their lines take (the margins).
    {
      layout: flex('row', px(theme.num('space.1').value - 2 * border), [
        px(0),
        px(0),
        px(0),
        px(0),
      ]),
    },
  );
  const space2 = theme.num('space.2');
  const stageBoard = frame(
    'stage',
    'stage',
    [drawing(theme, state, inner.width, inner.height), zoom],
    {
      h: 'fix',
      v: 'fix',
      width: inner.width,
      height: inner.height,
      // The zoom sits space.2 in from the corner, less its buttons' lines.
      layout: flex(
        'row',
        px(0),
        [px(space2.value - border), px(space2.value - border), px(0), px(0)],
        { justify: 'end' },
      ),
      // Its line sits outside the board: the margin keeps the room the CSS box takes, line included.
      margin: [border, border, border, border],
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color('line')),
      radius: corners(theme),
      clip: true,
    },
  );
  const words = theme.text('ui-small', 'text');
  const legend = frame(
    'legend',
    'legend',
    groups.map((name, i) =>
      frame(
        name,
        name,
        [
          {
            kind: 'ellipse',
            key: 'dot',
            name: 'dot',
            h: 'fix',
            v: 'fix',
            width: theme.num('space.2').value,
            height: theme.num('space.2').value,
            fill: theme.color(`group-${i + 1}`),
          },
          text('name', name, words),
          // The space after the name folds away in the flex row: the gap alone sets the count apart.
          text(
            'count',
            String(nodes.filter((n) => n.group === i + 1).length),
            theme.text('ui-small', 'text-soft'),
          ),
        ],
        {
          layout: flex('row', theme.num('space.1'), [px(0), px(0), px(0), px(0)], {
            align: 'center',
          }),
        },
      ),
    ),
    {
      layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)], {
        wrap: false,
        align: 'center',
      }),
    },
  );
  const foot = frame(
    'foot',
    'foot',
    [legend, smallButton(theme, 'table', text('label', 'Show as a table', label))],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: 'space-between',
      }),
    },
  );
  return frame('graph', 'NetworkGraph', [stageBoard, foot], {
    h: 'fix',
    width: stage.width,
    layout: flex('column', space2, [px(0), px(0), px(0), px(0)]),
  });
}

/** NetworkGraph: things and the links between them on a canvas, a representative small graph: at rest (the hubs named), one picked (its links in ink, the rest dimmed), the canvas focused. */
export function networkGraphSet(theme: Theme, icons: ReadonlyMap<string, Icon>): ComponentSet {
  const variants = ['default', 'picked', 'focus'].map((state) => ({
    props: [state],
    design: networkGraph(theme, icons, state),
  }));
  return {
    key: 'network-graph',
    name: 'NetworkGraph',
    properties: ['State'],
    variants,
    width: 1400,
  };
}

// The HTML of NetworkGraph.astro: the stage, the zoom and the foot. The canvas is drawn by its script,
// which the comparison does not run: it compares the frame around the drawing.

function networkGraphReference(
  setKey: string,
  [state = 'default']: readonly string[],
): string | undefined {
  if (setKey !== 'network-graph') return undefined;
  const focus =
    state === 'focus'
      ? ` style="${focusStyle.replace('var(--feitio-focus-offset)', 'calc(var(--feitio-focus-width) * -1)')}"`
      : '';
  const legend = groups
    .map(
      (name, i) =>
        `<li data-group="${name}"><span class="dot" data-color="${i + 1}" aria-hidden="true"></span>${name} <span class="n">${nodes.filter((n) => n.group === i + 1).length}</span></li>`,
    )
    .join('');
  const button = (attrs: string, content: string) =>
    `<button type="button" class="feitio-button" data-size="small"${attrs}>${content}</button>`;
  return `<div class="feitio-graph" data-ref id="graph-${state}" role="group" aria-label="The memory's notes" style="width: ${stage.width}px"><div class="stage" style="block-size: ${stage.height}px"><canvas tabindex="0" role="application" aria-label="The memory's notes"${focus}></canvas><div class="zoom" role="group" aria-label="Zoom">${button(' data-zoom="in" aria-label="Zoom in"', iconMarkup('plus'))}${button(' data-zoom="out" aria-label="Zoom out"', iconMarkup('minus'))}${button(' data-zoom="fit"', 'Fit')}</div></div><div class="foot"><ul class="legend" aria-label="Groups">${legend}</ul>${button(' data-table-switch', 'Show as a table')}</div></div>`;
}

export const networkGraphComponent: ComponentDefinition = {
  name: 'NetworkGraph',
  sets: (kit: Kit) => [networkGraphSet(kit.theme, new Map(kit.icons.map((i) => [i.name, i])))],
  reference: networkGraphReference,
};
