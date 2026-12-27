import { fillWords } from '../../combobox/calculations/combobox-search.ts';
import { hubsOf, localLayout, neighbourhood, neighbours } from '../calculations/graph-model.ts';
import {
  fitView,
  nodeAt,
  nodeToward,
  type View,
  viewShowing,
  zoomAt,
} from '../calculations/graph-view.ts';
import { drawGraph } from './draw-graph.ts';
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
 * its place; pan, zoom and Fit; hover and pick; the keyboard; the table switch; and the local view,
 * which follows data-focus and data-depth when the page changes them.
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
  let width = 0;
  let height = 0;
  let view: View = { x: 0, y: 0, k: 1 };
  let touched = false;
  let focused: string | undefined;
  let hovered: string | undefined;
  let frame = 0;

  function shownNodes(): DrawnNode[] {
    return nodes.filter((n) => n.shown);
  }

  function find(id: string | undefined): DrawnNode | undefined {
    return id ? nodes.find((n) => n.id === id && n.shown) : undefined;
  }

  function picked(): string | undefined {
    return find(graph.dataset.picked)?.id;
  }

  function draw(): void {
    const id = picked();
    drawGraph(window, canvas, {
      nodes,
      edges,
      view,
      width,
      height,
      picked: id,
      near: id ? (near.get(id) ?? new Set()) : new Set(),
      focused: window.document.activeElement === canvas ? focused : undefined,
      hovered,
      areas: graph.hasAttribute('data-areas'),
      groupLabels,
    });
  }

  function redraw(): void {
    if (frame) return;
    frame = window.requestAnimationFrame
      ? window.requestAnimationFrame(() => {
          frame = 0;
          draw();
        })
      : 0;
    if (!frame) draw();
  }

  function fit(): void {
    view = fitView(shownNodes(), width, height);
  }

  function measure(): void {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    if (!touched) fit();
    draw();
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
    fit();
    redraw();
  }

  function load(): void {
    ({ nodes, edges } = readGraph(graph));
    near = neighbours(edges.filter((e) => e.shown));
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

  function pick(id: string): void {
    const node = find(id);
    if (!node) return;
    graph.dataset.picked = node.id;
    say(words(graph.dataset.pickedWords ?? '', node));
    tell(node);
    redraw();
  }

  function unpick(): void {
    if (!picked()) return;
    delete graph.dataset.picked;
    say(graph.dataset.unpicked ?? '');
    tell(undefined);
    redraw();
  }

  function focusOn(node: DrawnNode): void {
    focused = node.id;
    say(words(graph.dataset.node ?? '', node));
    view = viewShowing(view, node, width, height);
    redraw();
  }

  function zoom(factor: number): void {
    touched = true;
    view = zoomAt(view, factor, width / 2, height / 2);
    redraw();
  }

  /** A pointer's place on the canvas. */
  function spot(event: { clientX: number; clientY: number }): { x: number; y: number } {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  function hover(node: DrawnNode | undefined, x: number, y: number): void {
    hovered = node?.id;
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
    redraw();
  }

  // Pointers: one drags the drawing, two pinch it; a press that hardly moves is a click.
  const pointers = new Map<number, { x: number; y: number }>();
  let travel = 0;
  let pinch = 0;
  canvas.addEventListener('pointerdown', (event) => {
    pointers.set(event.pointerId, spot(event));
    travel = 0;
    pinch = 0;
    canvas.setPointerCapture?.(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    const at = spot(event);
    const before = pointers.get(event.pointerId);
    if (!before) {
      hover(nodeAt(shownNodes(), view, at.x, at.y), at.x, at.y);
      return;
    }
    pointers.set(event.pointerId, at);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) view = zoomAt(view, distance / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
      pinch = distance;
      travel += 10;
    } else {
      travel += Math.abs(at.x - before.x) + Math.abs(at.y - before.y);
      view = { ...view, x: view.x + at.x - before.x, y: view.y + at.y - before.y };
    }
    touched = true;
    hover(undefined, 0, 0);
  });
  function release(event: PointerEvent): void {
    const was = pointers.size;
    if (!pointers.delete(event.pointerId)) return;
    if (was !== 1 || travel > 4) return;
    const at = spot(event);
    const node = nodeAt(shownNodes(), view, at.x, at.y);
    if (node) pick(node.id);
    else unpick();
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', (event) => {
    pointers.delete(event.pointerId);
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
      view = zoomAt(view, Math.exp(-event.deltaY * 0.002), at.x, at.y);
      redraw();
    },
    { passive: false },
  );

  canvas.addEventListener('focus', () => {
    const start =
      find(focused) ?? find(picked()) ?? [...shownNodes()].sort((a, b) => b.degree - a.degree)[0];
    if (start) focusOn(start);
  });
  canvas.addEventListener('blur', redraw);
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
    else if (event.key === '0') {
      touched = false;
      fit();
      redraw();
    }
  });

  for (const button of graph.querySelectorAll<HTMLElement>('[data-zoom]'))
    button.addEventListener('click', () => {
      const how = button.dataset.zoom;
      if (how === 'in') zoom(1.4);
      else if (how === 'out') zoom(1 / 1.4);
      else {
        touched = false;
        fit();
        redraw();
      }
    });

  const table = graph.querySelector<HTMLElement>('[data-table-switch]');
  table?.addEventListener('click', () => {
    const on = table.getAttribute('aria-pressed') !== 'true';
    table.setAttribute('aria-pressed', String(on));
    graph.toggleAttribute('data-table', on);
    if (!on) measure();
  });

  // The page changes the local view or the pick by its attributes; a framework, the rows.
  const Observer = (window as Window & { MutationObserver: typeof MutationObserver })
    .MutationObserver;
  new Observer((changes) => {
    if (changes.some((c) => c.attributeName === 'data-focus' || c.attributeName === 'data-depth'))
      local();
    else redraw();
  }).observe(graph, {
    attributes: true,
    attributeFilter: ['data-focus', 'data-depth', 'data-picked'],
  });
  for (const body of graph.querySelectorAll('[data-nodes], [data-edges]'))
    new Observer(() => {
      load();
      redraw();
    }).observe(body, { childList: true });

  load();
  const Resize = (window as Window & { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
  if (Resize) new Resize(() => measure()).observe(canvas);
  else window.addEventListener('resize', measure);
  measure();
}
