import type { Point } from './force-layout.ts';

/** Where the graph is seen from: screen = world × k + (x, y). */
export interface View {
  x: number;
  y: number;
  k: number;
}

/** How far the zoom goes either way. */
export const ZOOM_MIN = 0.05;
export const ZOOM_MAX = 8;

/** A dot's radius on the screen: it grows and shrinks with the zoom, but less, and stays visible. */
export function screenRadius(r: number, k: number): number {
  return r * Math.min(2, Math.max(0.5, Math.sqrt(k)));
}

/** The view that shows every point (with its radius) inside the width and height, with a margin. */
export function fitView(
  points: (Point & { r: number })[],
  width: number,
  height: number,
  margin = 24,
): View {
  if (!points.length || width <= 0 || height <= 0) return { x: width / 2, y: height / 2, k: 1 };
  const left = Math.min(...points.map((p) => p.x - p.r));
  const right = Math.max(...points.map((p) => p.x + p.r));
  const top = Math.min(...points.map((p) => p.y - p.r));
  const bottom = Math.max(...points.map((p) => p.y + p.r));
  const k = Math.max(
    ZOOM_MIN,
    Math.min(
      2,
      (width - margin * 2) / Math.max(1, right - left),
      (height - margin * 2) / Math.max(1, bottom - top),
    ),
  );
  return { x: width / 2 - ((left + right) / 2) * k, y: height / 2 - ((top + bottom) / 2) * k, k };
}

/** The view zoomed by a factor around a point of the screen, which stays where it is. */
export function zoomAt(view: View, factor: number, sx: number, sy: number): View {
  const k = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, view.k * factor));
  const ratio = k / view.k;
  return { x: sx - (sx - view.x) * ratio, y: sy - (sy - view.y) * ratio, k };
}

/** A point of the world on the screen. */
export function toScreen(view: View, point: Point): Point {
  return { x: point.x * view.k + view.x, y: point.y * view.k + view.y };
}

/** The node under a point of the screen (the nearest whose dot, plus some slack, holds it). */
export function nodeAt<T extends Point & { r: number }>(
  nodes: T[],
  view: View,
  sx: number,
  sy: number,
  slack = 4,
): T | undefined {
  let best: T | undefined;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const node of nodes) {
    const at = toScreen(view, node);
    const d = Math.hypot(at.x - sx, at.y - sy);
    if (d <= screenRadius(node.r, view.k) + slack && d < bestDistance) {
      best = node;
      bestDistance = d;
    }
  }
  return best;
}

/** The view moved so a point of the world sits at the middle of the screen, when it is off it. */
export function viewShowing(view: View, point: Point, width: number, height: number): View {
  const at = toScreen(view, point);
  const margin = 32;
  if (at.x >= margin && at.x <= width - margin && at.y >= margin && at.y <= height - margin)
    return view;
  return { ...view, x: width / 2 - point.x * view.k, y: height / 2 - point.y * view.k };
}

const DIRECTIONS: Record<string, Point> = {
  ArrowRight: { x: 1, y: 0 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowDown: { x: 0, y: 1 },
  ArrowUp: { x: 0, y: -1 },
};

/**
 * The node an arrow key leads to from a node: the nearest in that direction (within 67.5° of it),
 * among its neighbours first and, when none lies that way, among every node. Nearer and straighter
 * wins. Undefined for another key or when nothing lies that way.
 */
export function nodeToward<T extends Point & { id: string }>(
  from: T,
  key: string,
  nodes: T[],
  near: Set<string>,
): T | undefined {
  const direction = DIRECTIONS[key];
  if (!direction) return undefined;
  function best(candidates: T[]): T | undefined {
    let found: T | undefined;
    let score = Number.POSITIVE_INFINITY;
    for (const node of candidates) {
      if (node.id === from.id) continue;
      const dx = node.x - from.x;
      const dy = node.y - from.y;
      const d = Math.hypot(dx, dy);
      if (d === 0) continue;
      const cos = (dx * (direction as Point).x + dy * (direction as Point).y) / d;
      if (cos < Math.cos((67.5 * Math.PI) / 180)) continue;
      const s = d * (2 - cos);
      if (s < score) {
        score = s;
        found = node;
      }
    }
    return found;
  }
  return best(nodes.filter((n) => near.has(n.id))) ?? best(nodes);
}

/** A box on the screen: a label's place. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Whether two boxes overlap. */
export function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** The labels that fit, in the order given (the most important first): none covers another. */
export function labelsThatFit<T extends { box: Box }>(labels: T[]): T[] {
  const placed: T[] = [];
  for (const label of labels)
    if (!placed.some((other) => overlaps(other.box, label.box))) placed.push(label);
  return placed;
}

/** A group's soft area: its middle and its two radii, around every one of its nodes. */
export interface GroupArea {
  group: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

/** The areas of the groups, around their nodes with some room; a group with no node has none. */
export function groupAreas(
  nodes: (Point & { group: string; r: number })[],
  room = 24,
): GroupArea[] {
  const groups = [...new Set(nodes.map((n) => n.group).filter(Boolean))];
  return groups.map((group) => {
    const members = nodes.filter((n) => n.group === group);
    const left = Math.min(...members.map((n) => n.x - n.r));
    const right = Math.max(...members.map((n) => n.x + n.r));
    const top = Math.min(...members.map((n) => n.y - n.r));
    const bottom = Math.max(...members.map((n) => n.y + n.r));
    return {
      group,
      cx: (left + right) / 2,
      cy: (top + bottom) / 2,
      rx: ((right - left) / 2) * Math.SQRT2 + room,
      ry: ((bottom - top) / 2) * Math.SQRT2 + room,
    };
  });
}
