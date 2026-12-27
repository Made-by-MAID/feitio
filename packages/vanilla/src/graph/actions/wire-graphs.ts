import { fillWords } from '../../combobox/calculations/combobox-search.ts';
import type { Point } from '../calculations/force-layout.ts';
import { hubsOf, localLayout, neighbourhood, neighbours } from '../calculations/graph-model.ts';
import {
  approach,
  atRest,
  type Body,
  dragCircle,
  easeOut,
  gathered,
  pointsBetween,
  type Spring,
  springStep,
} from '../calculations/graph-motion.ts';
import {
  fitView,
  nodeAt,
  nodeToward,
  type View,
  viewShowing,
  zoomAt,
} from '../calculations/graph-view.ts';
import { GRAPH_MOTION, SPRING_TUNING } from '../data/graph-motion.ts';
import { drawGraph, type Highlight } from './draw-graph.ts';
import { type DrawnEdge, type DrawnNode, readGraph } from './read-graph.ts';

/** What feitio-graph-pick says: the node picked, or an empty id when the pick is undone. */
export interface GraphPickDetail {
  id: string;
  label: string;
  group: string;
}

const wired = new WeakSet<HTMLElement>();

/**
 * Wires every NetworkGraph under root (root itself included), each only once: the drawing, sized to
 * its place; pan, zoom and Fit; hover and pick; dragging a node; the keyboard; the table switch; and
 * the local view, which follows data-focus and data-depth when the page changes them. Everything
 * moves: the view eases to where it goes, the nodes settle into their places and move to new ones, a
 * dragged node pulls its neighbours along, a highlight crosses over; and nothing moves with the
 * page's reduced motion. Frames are drawn only while something moves.
 */
export function wireGraphs(window: Window, root: ParentNode): void {
  const graphs = [...root.querySelectorAll<HTMLElement>('.feitio-graph')];
  if ((root as Element).matches?.('.feitio-graph')) graphs.unshift(root as HTMLElement);
  for (const graph of graphs) {
    if (wired.has(graph)) continue;
    const canvas = graph.querySelector<HTMLCanvasElement>('canvas');
    if (!canvas) continue;
    wired.add(graph);
    wireOne(window, graph, canvas);
  }
}

/** A frame's length when there is no frame before it to measure from, in milliseconds. */
const FRAME = 1000 / 60;

/** The nodes moving from one set of places to another: where they started and where they go. */
interface Move {
  from: Point[];
  to: Point[];
  elapsed: number;
}

/** A node being dragged, with the neighbourhood its simulation moves. */
interface Drag {
  id: string;
  /** The pointer's place, in the graph's units: the dragged node follows it. */
  at: Point;
  /** The nodes taking part, in the order of the bodies; the first is the dragged one. */
  ids: string[];
  bodies: Body[];
  springs: Spring[];
  /** Still held by the pointer; once let go, the heat fades until the nodes rest. */
  held: boolean;
  heat: number;
}

function wireOne(window: Window, graph: HTMLElement, canvas: HTMLCanvasElement): void {
  const tip = graph.querySelector<HTMLElement>('.tip');
  const now = graph.querySelector<HTMLElement>('[data-now]');
  const help = graph.querySelector<HTMLElement>(`[id="${graph.id}-help"]`);
  const groupLabels = new Map(
    [...graph.querySelectorAll<HTMLElement>('.legend [data-group]')].map((li) => [
      li.dataset.group ?? '',
      li.dataset.label ?? '',
    ]),
  );
  let nodes: DrawnNode[] = [];
  let edges: DrawnEdge[] = [];
  let near = new Map<string, Set<string>>();
  /** Each node's place at rest, as its row gives it: where Fit brings a dragged node back. */
  let rest = new Map<string, Point>();
  let width = 0;
  let height = 0;
  /** The view drawn, and the one it is easing to. */
  let view: View = { x: 0, y: 0, k: 1 };
  let goal: View = view;
  let touched = false;
  let focused: string | undefined;
  let hovered: string | undefined;
  let move: Move | undefined;
  let drag: Drag | undefined;
  /** The highlight crossing over, and for how long it has. */
  let before: Highlight | undefined;
  let fading = 0;
  let frame = 0;
  let last: number | undefined;

  /** No motion: the page asks for less, or there are no frames to draw it in. */
  function still(): boolean {
    return (
      !window.requestAnimationFrame ||
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
    );
  }

  function shownNodes(): DrawnNode[] {
    return nodes.filter((n) => n.shown);
  }

  function find(id: string | undefined): DrawnNode | undefined {
    return id ? nodes.find((n) => n.id === id && n.shown) : undefined;
  }

  function picked(): string | undefined {
    return find(graph.dataset.picked)?.id;
  }

  function highlight(id = picked()): Highlight {
    return { picked: id, near: id ? (near.get(id) ?? new Set()) : new Set(), hovered };
  }

  function draw(): void {
    const lit = highlight();
    drawGraph(window, canvas, {
      nodes,
      edges,
      view,
      width,
      height,
      picked: lit.picked,
      near: lit.near,
      focused: window.document.activeElement === canvas ? focused : undefined,
      hovered,
      areas: graph.hasAttribute('data-areas'),
      groupLabels,
      before,
      fade: before ? fading / GRAPH_MOTION.fade : 1,
    });
  }

  /** One frame: everything that moves takes a step, the drawing follows, and if anything still moves, another frame. */
  function tick(time: number): void {
    frame = 0;
    const dt = last === undefined ? FRAME : Math.min(64, Math.max(0, time - last));
    last = time;
    if (view !== goal) view = approach(view, goal, dt, GRAPH_MOTION.viewLag);
    if (move) stepMove(dt);
    if (drag) stepDrag(dt);
    if (before) {
      fading += dt;
      if (fading >= GRAPH_MOTION.fade) before = undefined;
    }
    draw();
    if (view !== goal || move || drag || before) frame = window.requestAnimationFrame(tick);
    else last = undefined;
  }

  /** Draws in the next frame (many changes before it make one drawing). */
  function wake(): void {
    if (frame) return;
    if (still()) {
      view = goal;
      if (move) finishMove();
      before = undefined;
      draw();
      return;
    }
    frame = window.requestAnimationFrame(tick);
  }

  /** The view eases to another (at once with reduced motion). */
  function goTo(next: View): void {
    goal = next;
    wake();
  }

  function stepMove(dt: number): void {
    const going = move as Move;
    going.elapsed += dt;
    const t = easeOut(going.elapsed / GRAPH_MOTION.settle);
    // The last step lands on the places exactly.
    const places = t >= 1 ? going.to : pointsBetween(going.from, going.to, t);
    const dragged = new Set(drag?.ids ?? []);
    for (const [i, node] of nodes.entries()) {
      const at = places[i];
      if (at && !dragged.has(node.id)) {
        node.x = at.x;
        node.y = at.y;
      }
    }
    if (t >= 1) move = undefined;
  }

  function finishMove(): void {
    for (const [i, node] of nodes.entries()) {
      const at = move?.to[i];
      if (at) {
        node.x = at.x;
        node.y = at.y;
      }
    }
    move = undefined;
  }

  /** The nodes move from where they are to these places (at once with reduced motion). */
  function moveTo(places: Point[]): void {
    const from = nodes.map((n) => ({ x: n.x, y: n.y }));
    if (places.every((p, i) => p.x === from[i]?.x && p.y === from[i]?.y)) return;
    move = { from, to: places, elapsed: 0 };
    wake();
  }

  /** Where each node is going: the end of the move under way, or where it is. */
  function destinations(): Point[] {
    return nodes.map((n, i) => move?.to[i] ?? { x: n.x, y: n.y });
  }

  function fitGoal(places: Point[]): View {
    return fitView(
      nodes.flatMap((n, i) => (n.shown ? [{ ...(places[i] as Point), r: n.r }] : [])),
      width,
      height,
    );
  }

  function measure(): void {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    if (!touched) view = goal = fitGoal(destinations());
    draw();
  }

  /** Fit: every node back in its place, and all of them in sight. */
  function reset(): void {
    touched = false;
    const home = nodes.map((n) => rest.get(n.id) ?? { x: n.x, y: n.y });
    drag = undefined;
    moveTo(home);
    goTo(fitGoal(home));
  }

  /** The local view from data-focus and data-depth: rows hidden, hubs and the help counted again. */
  function local(): void {
    const focus = graph.dataset.focus;
    const inside =
      focus && nodes.some((n) => n.id === focus)
        ? neighbourhood(
            neighbours(edges),
            focus,
            Math.max(1, Math.min(3, Number(graph.dataset.depth) || 1)),
          )
        : undefined;
    const rows = [...graph.querySelectorAll<HTMLElement>('[data-nodes] > tr')];
    const places =
      inside && graph.dataset.layout !== 'given'
        ? localLayout(
            rows.map((row) => ({ id: row.dataset.id ?? '' })),
            edges,
            inside,
            Number(graph.dataset.seed) || 1,
          )
        : undefined;
    for (const row of rows) {
      const id = row.dataset.id ?? '';
      row.hidden = Boolean(inside && !inside.has(id));
      const at = places?.get(id);
      if (at) {
        row.dataset.lx = String(at.x);
        row.dataset.ly = String(at.y);
      } else {
        delete row.dataset.lx;
        delete row.dataset.ly;
      }
    }
    for (const row of graph.querySelectorAll<HTMLElement>('[data-edges] > tr'))
      row.hidden = Boolean(
        inside && !(inside.has(row.dataset.from ?? '') && inside.has(row.dataset.to ?? '')),
      );
    load();
    const hubs = hubsOf(shownNodes());
    for (const node of nodes) node.hub = hubs.has(node.id);
    for (const row of graph.querySelectorAll<HTMLElement>('[data-nodes] > tr'))
      row.toggleAttribute('data-hub', hubs.has(row.dataset.id ?? ''));
    if (help)
      help.textContent = fillWords(graph.dataset.help ?? '', {
        nodes: shownNodes().length,
        edges: edges.filter((e) => e.shown).length,
      });
    touched = false;
    goTo(fitGoal(destinations()));
  }

  /**
   * Reads the tables again. A node keeps where it is (a dragged one stays put) unless its place at
   * rest changed or it just came into the view: then it moves there, a newcomer from near the middle.
   * The first time, every node settles into its place from a little closer in.
   */
  function load(): void {
    const first = nodes.length === 0;
    const going = destinations();
    const was = new Map(nodes.map((n, i) => [n.id, { node: n, to: going[i] as Point }]));
    const read = readGraph(graph);
    const places = read.nodes.map((n) => ({ x: n.x, y: n.y }));
    const shownPlaces = places.filter((_, i) => read.nodes[i]?.shown);
    const middle = shownPlaces.length
      ? {
          x: shownPlaces.reduce((sum, p) => sum + p.x, 0) / shownPlaces.length,
          y: shownPlaces.reduce((sum, p) => sum + p.y, 0) / shownPlaces.length,
        }
      : { x: 0, y: 0 };
    const start = first
      ? gathered(places, GRAPH_MOTION.gather, Number(graph.dataset.seed) || 1)
      : places;
    const targets = read.nodes.map((n, i) => {
      const home = places[i] as Point;
      const old = was.get(n.id);
      const moved = !old || rest.get(n.id)?.x !== home.x || rest.get(n.id)?.y !== home.y;
      if (old && !moved && (old.node.shown || !n.shown)) {
        n.x = old.node.x;
        n.y = old.node.y;
        return old.to;
      }
      if (old?.node.shown) {
        n.x = old.node.x;
        n.y = old.node.y;
      } else if (first) {
        n.x = (start[i] as Point).x;
        n.y = (start[i] as Point).y;
      } else {
        // A newcomer: from near the middle of the view it joins.
        n.x = middle.x + (home.x - middle.x) * GRAPH_MOTION.gather;
        n.y = middle.y + (home.y - middle.y) * GRAPH_MOTION.gather;
      }
      return home;
    });
    nodes = read.nodes;
    edges = read.edges;
    rest = new Map(nodes.map((n, i) => [n.id, places[i] as Point]));
    near = neighbours(edges.filter((e) => e.shown));
    drag = undefined;
    move = undefined;
    moveTo(targets);
  }

  /** The point of the graph under a point of the screen. */
  function world(at: Point): Point {
    return { x: (at.x - view.x) / view.k, y: (at.y - view.y) / view.k };
  }

  /** A drag starts on a node: its neighbourhood joins the simulation, held by the ring around it. */
  function startDrag(id: string, at: Point): void {
    hover(undefined, 0, 0);
    if (still()) {
      drag = { id, at, ids: [id], bodies: [], springs: [], held: true, heat: 0 };
      return;
    }
    const circle = dragCircle(near, id, GRAPH_MOTION.dragDepth, GRAPH_MOTION.dragMost);
    const ids = [...circle.moving, ...circle.holding];
    const free = new Set(circle.moving.slice(1));
    const position = new Map(ids.map((i, n) => [i, n]));
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const bodies = ids.map((i) => {
      const node = byId.get(i) as DrawnNode;
      return { x: node.x, y: node.y, vx: 0, vy: 0, fixed: !free.has(i) };
    });
    const springs: Spring[] = [];
    for (const edge of edges) {
      const a = position.get(edge.from);
      const b = position.get(edge.to);
      if (!edge.shown || a === undefined || b === undefined) continue;
      if (!free.has(edge.from) && !free.has(edge.to) && a !== 0 && b !== 0) continue;
      const p = bodies[a] as Body;
      const q = bodies[b] as Body;
      springs.push({ a, b, length: Math.max(12, Math.hypot(p.x - q.x, p.y - q.y)) });
    }
    drag = { id, at, ids, bodies, springs, held: true, heat: 1 };
    wake();
  }

  /** The pointer moved the dragged node: with reduced motion only it moves, at once. */
  function dragTo(at: Point): void {
    const going = drag as Drag;
    going.at = at;
    const node = find(going.id);
    if (still() && node) {
      node.x = at.x;
      node.y = at.y;
      draw();
      return;
    }
    wake();
  }

  function stepDrag(dt: number): void {
    const going = drag as Drag;
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const held = going.bodies[0];
    if (held && going.held) {
      held.x = going.at.x;
      held.y = going.at.y;
    }
    // Nodes the drag comes near push back too, held where they are.
    const known = new Set(going.ids);
    const reach = SPRING_TUNING.reach;
    if (going.held && going.bodies.length < GRAPH_MOTION.dragMost * 2)
      for (const node of nodes)
        if (
          node.shown &&
          !known.has(node.id) &&
          Math.abs(node.x - going.at.x) < reach &&
          Math.abs(node.y - going.at.y) < reach
        ) {
          going.ids.push(node.id);
          going.bodies.push({ x: node.x, y: node.y, vx: 0, vy: 0, fixed: true });
        }
    const steps = Math.max(1, Math.min(3, Math.round(dt / FRAME)));
    for (let i = 0; i < steps; i += 1) {
      if (!going.held) going.heat *= GRAPH_MOTION.cool;
      going.bodies = springStep(going.bodies, going.springs, going.heat, SPRING_TUNING);
    }
    for (const [i, id] of going.ids.entries()) {
      const node = byId.get(id);
      const body = going.bodies[i] as Body;
      if (node && !body.fixed) {
        node.x = body.x;
        node.y = body.y;
      }
    }
    if (going.held) {
      const node = byId.get(going.id);
      if (node) {
        node.x = going.at.x;
        node.y = going.at.y;
      }
    } else if (going.heat < 0.02 || atRest(going.bodies)) drag = undefined;
  }

  function letGo(): void {
    if (!drag) return;
    if (still()) {
      drag = undefined;
      return;
    }
    drag.held = false;
    wake();
  }

  function words(template: string, node: DrawnNode): string {
    return fillWords(template, {
      name: node.label,
      group: node.groupLabel,
      n: node.degree,
    });
  }

  function say(text: string): void {
    if (now) now.textContent = text;
  }

  function tell(node: DrawnNode | undefined): void {
    const detail: GraphPickDetail = {
      id: node?.id ?? '',
      label: node?.label ?? '',
      group: node?.group ?? '',
    };
    const Custom = (window as Window & { CustomEvent: typeof CustomEvent }).CustomEvent;
    graph.dispatchEvent(new Custom('feitio-graph-pick', { bubbles: true, detail }));
  }

  /** The pick on screen: the page may change data-picked on its own. */
  let seen = picked();

  /** The highlight is about to change: the one on screen starts fading out. */
  function crossOver(): void {
    before = highlight(seen);
    fading = 0;
  }

  function pick(id: string): void {
    const node = find(id);
    if (!node) return;
    crossOver();
    graph.dataset.picked = node.id;
    seen = node.id;
    say(words(graph.dataset.pickedWords ?? '', node));
    tell(node);
    wake();
  }

  function unpick(): void {
    if (!picked()) return;
    crossOver();
    delete graph.dataset.picked;
    seen = undefined;
    say(graph.dataset.unpicked ?? '');
    tell(undefined);
    wake();
  }

  function focusOn(node: DrawnNode): void {
    focused = node.id;
    say(words(graph.dataset.node ?? '', node));
    goTo(viewShowing(goal, node, width, height));
  }

  function zoom(factor: number): void {
    touched = true;
    goTo(zoomAt(goal, factor, width / 2, height / 2));
  }

  /** A pointer's place on the canvas. */
  function spot(event: { clientX: number; clientY: number }): { x: number; y: number } {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  function hover(node: DrawnNode | undefined, x: number, y: number): void {
    if (node?.id !== hovered) {
      crossOver();
      hovered = node?.id;
    }
    canvas.toggleAttribute('data-over', Boolean(node));
    if (tip) {
      tip.hidden = !node;
      if (node) {
        const [name, about] = [tip.querySelector('strong'), tip.querySelector('span')];
        if (name) name.textContent = node.label;
        if (about)
          about.textContent = words(graph.dataset.about ?? '', {
            ...node,
            groupLabel: node.groupLabel || (graph.dataset.noGroup ?? ''),
          });
        tip.style.left = `${Math.round(x + 12)}px`;
        tip.style.top = `${Math.round(y + 12)}px`;
      }
    }
    wake();
  }

  /** The drawing follows the pointer exactly; a zoom under way goes on from there. */
  function pan(dx: number, dy: number): void {
    view = { ...view, x: view.x + dx, y: view.y + dy };
    goal = goal === view ? view : { ...goal, x: goal.x + dx, y: goal.y + dy };
    touched = true;
    wake();
  }

  // Pointers: one on a node drags it, one elsewhere drags the drawing, two pinch it; a press that
  // hardly moves is a click.
  const pointers = new Map<number, { x: number; y: number }>();
  let travel = 0;
  let pinch = 0;
  let pressed: string | undefined;
  canvas.addEventListener('pointerdown', (event) => {
    const at = spot(event);
    pointers.set(event.pointerId, at);
    travel = 0;
    pinch = 0;
    pressed = pointers.size === 1 ? nodeAt(shownNodes(), view, at.x, at.y)?.id : undefined;
    canvas.setPointerCapture?.(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    const at = spot(event);
    const prior = pointers.get(event.pointerId);
    if (!prior) {
      hover(nodeAt(shownNodes(), view, at.x, at.y), at.x, at.y);
      return;
    }
    pointers.set(event.pointerId, at);
    if (pointers.size === 2) {
      letGo();
      pressed = undefined;
      const [a, b] = [...pointers.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) {
        // A pinch follows the fingers: no easing.
        view = goal = zoomAt(view, distance / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
        touched = true;
        wake();
      }
      pinch = distance;
      travel += 10;
      return;
    }
    travel += Math.abs(at.x - prior.x) + Math.abs(at.y - prior.y);
    if (pressed && travel > 4) {
      if (!drag || drag.id !== pressed || !drag.held) startDrag(pressed, world(at));
      dragTo(world(at));
    } else if (!pressed) {
      pan(at.x - prior.x, at.y - prior.y);
      if (hovered) hover(undefined, 0, 0);
    }
  });
  function release(event: PointerEvent): void {
    const was = pointers.size;
    if (!pointers.delete(event.pointerId)) return;
    if (drag?.held) letGo();
    pressed = undefined;
    if (was !== 1 || travel > 4) return;
    const at = spot(event);
    const node = nodeAt(shownNodes(), view, at.x, at.y);
    if (node) pick(node.id);
    else unpick();
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', (event) => {
    pointers.delete(event.pointerId);
    if (drag?.held) letGo();
    pressed = undefined;
  });
  canvas.addEventListener('pointerleave', () => {
    if (!pointers.size) hover(undefined, 0, 0);
  });
  canvas.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      const at = spot(event);
      touched = true;
      // Lines and pages count as pixels; a trackpad's pinch (the wheel with Ctrl) comes in small steps.
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height || 400 : 1;
      const rate = event.ctrlKey ? 0.01 : 0.002;
      goTo(zoomAt(goal, Math.exp(-event.deltaY * unit * rate), at.x, at.y));
    },
    { passive: false },
  );

  canvas.addEventListener('focus', () => {
    const start =
      find(focused) ?? find(picked()) ?? [...shownNodes()].sort((a, b) => b.degree - a.degree)[0];
    if (start) focusOn(start);
  });
  canvas.addEventListener('blur', wake);
  canvas.addEventListener('keydown', (event) => {
    const from = find(focused);
    if (event.key.startsWith('Arrow')) {
      event.preventDefault();
      const next =
        from && nodeToward(from, event.key, shownNodes(), near.get(from.id) ?? new Set());
      if (next) focusOn(next);
    } else if ((event.key === 'Enter' || event.key === ' ') && from) {
      event.preventDefault();
      pick(from.id);
    } else if (event.key === 'Escape' && picked()) {
      event.preventDefault();
      unpick();
    } else if (event.key === '+' || event.key === '=') zoom(1.4);
    else if (event.key === '-') zoom(1 / 1.4);
    else if (event.key === '0') reset();
  });

  for (const button of graph.querySelectorAll<HTMLElement>('[data-zoom]'))
    button.addEventListener('click', () => {
      const how = button.dataset.zoom;
      if (how === 'in') zoom(1.4);
      else if (how === 'out') zoom(1 / 1.4);
      else reset();
    });

  // The switch says what it will show: the tables, or the drawing again.
  const table = graph.querySelector<HTMLElement>('[data-table-switch]');
  table?.addEventListener('click', () => {
    const on = !graph.hasAttribute('data-table');
    graph.toggleAttribute('data-table', on);
    const label = on ? table.dataset.drawingWords : table.dataset.tableWords;
    if (label) table.textContent = label;
    if (!on) measure();
  });

  // The page changes the local view or the pick by its attributes; a framework, the rows.
  const Observer = (window as Window & { MutationObserver: typeof MutationObserver })
    .MutationObserver;
  new Observer((changes) => {
    if (changes.some((c) => c.attributeName === 'data-focus' || c.attributeName === 'data-depth'))
      local();
    else {
      if (picked() !== seen) crossOver();
      seen = picked();
      wake();
    }
  }).observe(graph, {
    attributes: true,
    attributeFilter: ['data-focus', 'data-depth', 'data-picked'],
  });
  for (const body of graph.querySelectorAll('[data-nodes], [data-edges]'))
    new Observer(() => {
      load();
      wake();
    }).observe(body, { childList: true });

  load();
  seen = picked();
  const Resize = (window as Window & { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
  if (Resize) new Resize(() => measure()).observe(canvas);
  else window.addEventListener('resize', measure);
  measure();
}
