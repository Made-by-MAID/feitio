import {
  type Box,
  groupAreas,
  labelsThatFit,
  screenRadius,
  toScreen,
  type View,
} from '../calculations/graph-view.ts';
import type { DrawnEdge, DrawnNode } from './read-graph.ts';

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
}

/**
 * Draws a frame on the canvas, in the page's colours (the tokens, read where the graph is, so day,
 * night and any theme follow): the group areas, the lines (links solid, suggestions dashed; the
 * picked one's in ink), the dots (the rest dimmed while one is picked) and the names that fit.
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
  const lit = (id: string): boolean => !picked || id === picked || near.has(id);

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

  // Lines: the ordinary ones first, in one path each kind, then the picked node's in ink.
  const ordinary = new Path2D();
  const suggested = new Path2D();
  const inked = new Path2D();
  const inkedSuggested = new Path2D();
  for (const edge of scene.edges) {
    const a = byId.get(edge.from);
    const b = byId.get(edge.to);
    if (!edge.shown || !a || !b) continue;
    const touching = picked !== undefined && (edge.from === picked || edge.to === picked);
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
  ctx.globalAlpha = picked ? 0.12 : 0.4;
  ctx.strokeStyle = soft;
  ctx.stroke(ordinary);
  ctx.setLineDash([5, 4]);
  ctx.globalAlpha = picked ? 0.25 : 0.9;
  ctx.strokeStyle = color('accent-strong');
  ctx.lineWidth = 1.5;
  ctx.stroke(suggested);
  ctx.globalAlpha = 1;
  ctx.stroke(inkedSuggested);
  ctx.setLineDash([]);
  ctx.strokeStyle = ink;
  ctx.stroke(inked);

  // Dots: the dimmed ones under the lit ones.
  const order = [...shown].sort((a, b) => Number(lit(a.id)) - Number(lit(b.id)));
  for (const node of order) {
    const at = toScreen(view, node);
    const r = screenRadius(node.r, view.k);
    ctx.globalAlpha = lit(node.id) ? 1 : 0.2;
    ctx.fillStyle = node.color ? color(`group-${node.color}`) : soft;
    ctx.beginPath();
    ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = paper;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  function ring(id: string | undefined, stroke: string, width: number, gap: number): void {
    const node = id ? byId.get(id) : undefined;
    if (!node) return;
    const at = toScreen(view, node);
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.beginPath();
    ctx.arc(at.x, at.y, screenRadius(node.r, view.k) + gap, 0, Math.PI * 2);
    ctx.stroke();
  }
  ring(scene.hovered, ink, 1.5, 2);
  ring(picked, ink, 2, 2);
  ring(scene.focused, color('accent'), 3, 5);

  // Names: the picked one, the keyboard's, the neighbours, then the hubs; none covers another.
  ctx.font = `700 ${size * 0.8}px ${font}`;
  const wanted = [
    ...[picked, scene.focused].flatMap((id) =>
      id && byId.get(id) ? [byId.get(id) as DrawnNode] : [],
    ),
    ...(picked ? shown.filter((n) => near.has(n.id)) : []),
    ...shown.filter((n) => n.hub && lit(n.id)).sort((a, b) => b.degree - a.degree),
  ].filter((n, i, list) => list.indexOf(n) === i);
  const labels = labelsThatFit(
    wanted.map((node) => {
      const at = toScreen(view, node);
      const r = screenRadius(node.r, view.k);
      const w = ctx.measureText(node.label).width;
      const box: Box = { x: at.x + r + 3, y: at.y - size * 0.5, w, h: size };
      return { node, box };
    }),
  );
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const { node, box } of labels) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = paper;
    ctx.strokeText(node.label, box.x, box.y + box.h / 2);
    ctx.fillStyle = ink;
    ctx.fillText(node.label, box.x, box.y + box.h / 2);
  }
}
