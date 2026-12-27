import { mix as mixed } from '../calculations/graph-motion.ts';
import {
  type Box,
  groupAreas,
  labelsThatFit,
  screenRadius,
  toScreen,
  type View,
} from '../calculations/graph-view.ts';
import type { DrawnEdge, DrawnNode } from './read-graph.ts';

/** What is lit: the picked node with its neighbours, and the one under the pointer. */
export interface Highlight {
  picked?: string;
  near: Set<string>;
  hovered?: string;
}

/** What one frame of a NetworkGraph shows. */
export interface Scene {
  nodes: DrawnNode[];
  edges: DrawnEdge[];
  view: View;
  width: number;
  height: number;
  /** The picked node, its neighbours (drawn in full) and the one the keyboard is on. */
  picked?: string;
  near: Set<string>;
  focused?: string;
  hovered?: string;
  /** Draws the groups as soft areas, with their names. */
  areas: boolean;
  groupLabels: Map<string, string>;
  /** The highlight before this one, and how far (0 to 1) the drawing has crossed over from it. */
  before?: Highlight;
  fade?: number;
}

/**
 * Draws a frame on the canvas, in the page's colours (the tokens, read where the graph is, so day,
 * night and any theme follow): the group areas, the lines (links solid, suggestions dashed; the
 * picked one's in ink), the dots (the rest dimmed while one is picked) and the names that fit. While
 * the highlight changes, the one before fades out as the new one fades in.
 */
export function drawGraph(window: Window, canvas: HTMLCanvasElement, scene: Scene): void {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ctx = context;
  const style = window.getComputedStyle(canvas);
  function color(role: string): string {
    return style.getPropertyValue(`--feitio-color-${role}`).trim() || 'black';
  }
  const ink = color('text');
  const soft = color('text-soft');
  const paper = color('surface-top');
  const font = style.getPropertyValue('--feitio-font-ui').trim() || 'sans-serif';
  const size = Number.parseFloat(style.fontSize) || 16;
  const ratio = canvas.width / Math.max(1, scene.width);
  const { view, picked, near } = scene;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, scene.width, scene.height);
  const shown = scene.nodes.filter((n) => n.shown);
  const byId = new Map(shown.map((n) => [n.id, n]));
  if (scene.areas) {
    ctx.font = `700 ${size * 0.85}px ${font}`;
    ctx.textAlign = 'center';
    for (const area of groupAreas(shown)) {
      const at = toScreen(view, { x: area.cx, y: area.cy });
      const tint = shown.find((n) => n.group === area.group)?.color ?? 0;
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = tint ? color(`group-${tint}`) : soft;
      ctx.beginPath();
      ctx.ellipse(at.x, at.y, area.rx * view.k, area.ry * view.k, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = ink;
      ctx.fillText(
        scene.groupLabels.get(area.group) ?? area.group,
        at.x,
        at.y - area.ry * view.k + size * 1.1,
      );
    }
    ctx.textAlign = 'start';
  }

  const fade = scene.before ? Math.min(1, Math.max(0, scene.fade ?? 1)) : 1;
  const before = fade < 1 ? scene.before : undefined;
  const now: Highlight = { picked, near, hovered: scene.hovered };
  function litIn(state: Highlight, id: string): boolean {
    return !state.picked || id === state.picked || state.near.has(id);
  }
  function lit(id: string): boolean {
    return litIn(now, id);
  }

  // Lines: the ordinary ones first, in one path each kind, then the picked node's in ink. While the
  // pick changes, the lines of the one before are drawn too, fading out.
  function lines(state: Highlight, weight: number): void {
    const ordinary = new Path2D();
    const suggested = new Path2D();
    const inked = new Path2D();
    const inkedSuggested = new Path2D();
    const chosen = state.picked;
    for (const edge of scene.edges) {
      const a = byId.get(edge.from);
      const b = byId.get(edge.to);
      if (!edge.shown || !a || !b) continue;
      const touching = chosen !== undefined && (edge.from === chosen || edge.to === chosen);
      const path =
        edge.kind === 'suggestion'
          ? touching
            ? inkedSuggested
            : suggested
          : touching
            ? inked
            : ordinary;
      const from = toScreen(view, a);
      const to = toScreen(view, b);
      path.moveTo(from.x, from.y);
      path.lineTo(to.x, to.y);
    }
    ctx.lineWidth = 1;
    ctx.globalAlpha = (chosen ? 0.12 : 0.4) * weight;
    ctx.strokeStyle = soft;
    ctx.stroke(ordinary);
    ctx.setLineDash([5, 4]);
    ctx.globalAlpha = (chosen ? 0.25 : 0.9) * weight;
    ctx.strokeStyle = color('accent-strong');
    ctx.lineWidth = 1.5;
    ctx.stroke(suggested);
    ctx.globalAlpha = weight;
    ctx.stroke(inkedSuggested);
    ctx.setLineDash([]);
    ctx.strokeStyle = ink;
    ctx.stroke(inked);
  }
  if (before && before.picked !== picked) {
    lines(before, 1 - fade);
    lines(now, fade);
  } else lines(now, 1);

  // Dots: the dimmed ones under the lit ones.
  const order = [...shown].sort((a, b) => Number(lit(a.id)) - Number(lit(b.id)));
  for (const node of order) {
    const at = toScreen(view, node);
    const r = screenRadius(node.r, view.k);
    const alpha = lit(node.id) ? 1 : 0.2;
    ctx.globalAlpha = before ? mixed(litIn(before, node.id) ? 1 : 0.2, alpha, fade) : alpha;
    ctx.fillStyle = node.color ? color(`group-${node.color}`) : soft;
    ctx.beginPath();
    ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = paper;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  function ring(
    id: string | undefined,
    stroke: string,
    width: number,
    gap: number,
    weight = 1,
  ): void {
    const node = id ? byId.get(id) : undefined;
    if (!node || weight <= 0) return;
    const at = toScreen(view, node);
    ctx.globalAlpha = weight;
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.beginPath();
    ctx.arc(at.x, at.y, screenRadius(node.r, view.k) + gap, 0, Math.PI * 2);
    ctx.stroke();
  }
  // A ring that is leaving fades out as the new one fades in.
  for (const which of ['hovered', 'picked'] as const) {
    const [width, weight] = which === 'hovered' ? [1.5, 2] : [2, 2];
    if (before && before[which] !== now[which]) {
      ring(before[which], ink, width, weight, 1 - fade);
      ring(now[which], ink, width, weight, fade);
    } else ring(now[which], ink, width, weight);
  }
  ctx.globalAlpha = 1;
  ring(scene.focused, color('accent'), 3, 5);

  // Names: the picked one, the keyboard's, the neighbours, then the hubs; none covers another. While
  // the pick changes, the names of the one before fade out and the new ones fade in.
  ctx.font = `700 ${size * 0.8}px ${font}`;
  function names(state: Highlight): { node: DrawnNode; box: Box }[] {
    const wanted = [
      ...[state.picked, scene.focused].flatMap((id) =>
        id && byId.get(id) ? [byId.get(id) as DrawnNode] : [],
      ),
      ...(state.picked ? shown.filter((n) => state.near.has(n.id)) : []),
      ...shown.filter((n) => n.hub && litIn(state, n.id)).sort((a, b) => b.degree - a.degree),
    ].filter((n, i, list) => list.indexOf(n) === i);
    return labelsThatFit(
      wanted.map((node) => {
        const at = toScreen(view, node);
        const r = screenRadius(node.r, view.k);
        const w = ctx.measureText(node.label).width;
        const box: Box = { x: at.x + r + 3, y: at.y - size * 0.5, w, h: size };
        return { node, box };
      }),
    );
  }
  const labels = names(now);
  const kept = new Set(labels.map((l) => l.node.id));
  const old = before ? names(before) : labels;
  const leaving = old.filter((l) => !kept.has(l.node.id));
  const was = new Set(old.map((l) => l.node.id));
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const [list, weight] of [
    [leaving, 1 - fade],
    [labels, fade],
  ] as const)
    for (const { node, box } of list) {
      ctx.globalAlpha = list === labels && was.has(node.id) ? 1 : weight;
      ctx.lineWidth = 3;
      ctx.strokeStyle = paper;
      ctx.strokeText(node.label, box.x, box.y + box.h / 2);
      ctx.fillStyle = ink;
      ctx.fillText(node.label, box.x, box.y + box.h / 2);
    }
  ctx.globalAlpha = 1;
}
