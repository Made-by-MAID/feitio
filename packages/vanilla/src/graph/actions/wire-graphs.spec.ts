import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import { drawGraph } from './draw-graph.ts';
import { wireGraphs } from './wire-graphs.ts';

// Placed by hand, the view at 1:1 from the corner (a canvas with no size): screen = world.
const ROWS = [
  ['hub', 'hub.md', 'tasks', 1, 100, 100, 6, 3, true],
  ['right', 'right.md', 'tasks', 1, 160, 100, 4, 1, false],
  ['down', 'down.md', 'career', 2, 100, 160, 4, 1, false],
  ['far', 'far.md', '', 0, 400, 400, 3, 1, false],
] as const;

function graphHtml(attributes = ''): string {
  const nodes = ROWS.map(
    ([id, label, group, color, x, y, r, degree, hub]) =>
      `<tr data-id="${id}" data-group="${group}" data-color="${color}" data-x="${x}" data-y="${y}" data-r="${r}" data-degree="${degree}"${hub ? ' data-hub' : ''}><th scope="row">${label}</th><td>${group}</td><td>${degree}</td></tr>`,
  ).join('');
  const edges = [
    ['hub', 'right', 'link'],
    ['hub', 'down', 'link'],
    ['far', 'right', 'link'],
    ['down', 'far', 'suggestion'],
  ]
    .map(
      ([from, to, kind]) =>
        `<tr data-from="${from}" data-to="${to}" data-kind="${kind}"><td>${from}</td><td>${to}</td><td>${kind}</td></tr>`,
    )
    .join('');
  return `<div class="feitio-graph" id="g" role="group" aria-label="Notes" ${attributes} data-help="{nodes} nodes, {edges} links" data-node="{name}, {group}, {n} links" data-about="{group} · {n} links" data-picked-words="Picked: {name}" data-unpicked="Nothing picked" data-no-group="no group">
<div class="stage"><canvas tabindex="0"></canvas><div class="tip" hidden><strong></strong><span></span></div><div class="zoom"><button type="button" data-zoom="in">+</button><button type="button" data-zoom="out">-</button><button type="button" data-zoom="fit">Fit</button></div></div>
<p id="g-help"></p><p data-now role="status"></p>
<div class="foot"><ul class="legend"><li data-group="tasks" data-label="Tasks">Tasks</li></ul><button type="button" data-table-switch aria-pressed="false">Show as a table</button></div>
<div class="tables"><table><tbody data-nodes>${nodes}</tbody></table><table><tbody data-edges>${edges}</tbody></table></div></div>`;
}

function page(attributes = '') {
  const window = new HappyWindow();
  window.document.body.innerHTML = graphHtml(attributes);
  const doc = window.document as unknown as Document;
  wireGraphs(window as unknown as Window, doc);
  wireGraphs(window as unknown as Window, doc);
  const graph = doc.getElementById('g') as HTMLElement;
  const canvas = graph.querySelector('canvas') as HTMLCanvasElement;
  const picks: string[] = [];
  graph.addEventListener('feitio-graph-pick', (event) =>
    picks.push((event as CustomEvent<{ id: string }>).detail.id),
  );
  function pointer(type: string, x: number, y: number, pointerId = 1): void {
    canvas.dispatchEvent(
      new window.PointerEvent(type, {
        clientX: x,
        clientY: y,
        pointerId,
        bubbles: true,
      }) as unknown as Event,
    );
  }
  function key(name: string): boolean {
    const event = new window.KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
    }) as unknown as KeyboardEvent;
    canvas.dispatchEvent(event);
    return event.defaultPrevented;
  }
  const said = () => (graph.querySelector('[data-now]') as HTMLElement).textContent;
  return { window, doc, graph, canvas, picks, pointer, key, said };
}

test('a click on a dot picks it and says so; a click on nothing unpicks', () => {
  const { graph, pointer, picks, said } = page();
  pointer('pointerdown', 161, 101);
  pointer('pointerup', 161, 101);
  expect(graph.dataset.picked).toBe('right');
  expect(said()).toBe('Picked: right.md');
  pointer('pointerdown', 300, 20);
  pointer('pointerup', 300, 20);
  expect(graph.dataset.picked).toBeUndefined();
  expect(said()).toBe('Nothing picked');
  pointer('pointerdown', 300, 20);
  pointer('pointerup', 300, 20);
  expect(picks).toEqual(['right', '']);
});

test('dragging pans instead of picking; hovering a dot shows its name and group', () => {
  const { graph, pointer } = page();
  pointer('pointerdown', 100, 100);
  pointer('pointermove', 150, 100);
  pointer('pointerup', 150, 100);
  expect(graph.dataset.picked).toBeUndefined();
  // The drawing moved 50 to the right: the hub is now at 150.
  pointer('pointermove', 150, 100, 2);
  const tip = graph.querySelector('.tip') as HTMLElement;
  expect(tip.hidden).toBe(false);
  expect(tip.textContent).toBe('hub.mdtasks · 3 links');
  pointer('pointermove', 300, 20, 2);
  expect(tip.hidden).toBe(true);
  // The far node has no group: the label says so.
  pointer('pointermove', 450, 400, 2);
  expect(tip.textContent).toBe('far.mdno group · 1 links');
  pointer('pointerleave', 0, 0);
  expect(tip.hidden).toBe(true);
});

test('two pointers pinch to zoom; a pinch never picks', () => {
  const { graph, pointer, canvas, window } = page();
  pointer('pointerdown', 0, 0, 1);
  pointer('pointerdown', 100, 0, 2);
  pointer('pointermove', 100, 0, 2);
  pointer('pointermove', 200, 0, 2);
  pointer('pointerup', 200, 0, 2);
  pointer('pointerup', 0, 0, 1);
  expect(graph.dataset.picked).toBeUndefined();
  // Zoomed ×2 around (100, 0): the hub went from 100,100 to 100,200.
  pointer('pointerdown', 100, 200, 4);
  pointer('pointerup', 100, 200, 4);
  expect(graph.dataset.picked).toBe('hub');
  pointer('pointerdown', 0, 0, 5);
  canvas.dispatchEvent(
    new window.PointerEvent('pointercancel', { pointerId: 5 }) as unknown as Event,
  );
  pointer('pointerup', 0, 0, 5);
  expect(graph.dataset.picked).toBe('hub');
});

test('the wheel and the buttons zoom; Fit brings it back', () => {
  const { graph, pointer, canvas, window } = page();
  const wheel = new window.WheelEvent('wheel', {
    deltaY: -346.57359,
    cancelable: true,
  });
  // happy-dom's wheel has no place: the corner.
  Object.defineProperties(wheel, { clientX: { value: 0 }, clientY: { value: 0 } });
  canvas.dispatchEvent(wheel as unknown as Event);
  expect(wheel.defaultPrevented).toBe(true);
  // ×2 around the corner: the right node went from 160,100 to 320,200.
  pointer('pointerdown', 320, 200);
  pointer('pointerup', 320, 200);
  expect(graph.dataset.picked).toBe('right');
  for (const how of ['in', 'out', 'fit'])
    (graph.querySelector(`[data-zoom="${how}"]`) as HTMLElement).click();
  pointer('pointerdown', 100, 160);
  pointer('pointerup', 100, 160);
  expect(graph.dataset.picked).toBe('down');
});

test('the keyboard: Tab enters on the most linked, the arrows go to neighbours, Enter picks, Esc unpicks', () => {
  const { graph, canvas, key, said, picks, window } = page();
  canvas.dispatchEvent(new window.FocusEvent('focus') as unknown as Event);
  expect(said()).toBe('hub.md, tasks, 3 links');
  expect(key('ArrowRight')).toBe(true);
  expect(said()).toBe('right.md, tasks, 1 links');
  key('ArrowUp');
  expect(said()).toBe('right.md, tasks, 1 links');
  key('ArrowLeft');
  key('ArrowDown');
  expect(said()).toBe('down.md, career, 1 links');
  expect(key('Enter')).toBe(true);
  expect(graph.dataset.picked).toBe('down');
  expect(key('Escape')).toBe(true);
  expect(key('Escape')).toBe(false);
  expect(picks).toEqual(['down', '']);
  key(' ');
  expect(graph.dataset.picked).toBe('down');
  for (const k of ['+', '=', '-', '0', 'x']) expect(key(k)).toBe(false);
  canvas.dispatchEvent(new window.FocusEvent('blur') as unknown as Event);
  canvas.dispatchEvent(new window.FocusEvent('focus') as unknown as Event);
  expect(said()).toBe('down.md, career, 1 links');
});

test('the local view follows data-focus and data-depth', async () => {
  const { graph, doc } = page();
  graph.dataset.focus = 'far';
  graph.dataset.depth = '1';
  await new Promise((resolve) => setTimeout(resolve, 0));
  const hidden = () =>
    [...doc.querySelectorAll<HTMLElement>('[data-nodes] > tr')]
      .filter((row) => row.hidden)
      .map((row) => row.dataset.id);
  expect(hidden()).toEqual(['hub']);
  expect((doc.getElementById('g-help') as HTMLElement).textContent).toBe('3 nodes, 2 links');
  delete graph.dataset.focus;
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(hidden()).toEqual([]);
  graph.dataset.picked = 'hub';
  await new Promise((resolve) => setTimeout(resolve, 0));
  const body = doc.querySelector('[data-edges]') as HTMLElement;
  body.innerHTML = '';
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(graph.dataset.picked).toBe('hub');
});

test('the table switch shows the tables in place of the drawing', () => {
  const { graph } = page();
  const button = graph.querySelector('[data-table-switch]') as HTMLElement;
  button.click();
  expect(button.getAttribute('aria-pressed')).toBe('true');
  expect(graph.hasAttribute('data-table')).toBe(true);
  button.click();
  expect(graph.hasAttribute('data-table')).toBe(false);
});

test('a graph with no canvas is left alone; one picked from the start keeps it', () => {
  const window = new HappyWindow();
  window.document.body.innerHTML = `<div class="feitio-graph"></div>${graphHtml('data-picked="right" data-areas')}`;
  const doc = window.document as unknown as Document;
  wireGraphs(window as unknown as Window, doc.getElementById('g') as HTMLElement);
  expect((doc.getElementById('g') as HTMLElement).dataset.picked).toBe('right');
});

test('drawing paints dots, lines, areas and names with the theme’s colours', () => {
  const window = new HappyWindow();
  const doc = window.document as unknown as Document;
  const canvas = doc.createElement('canvas');
  const calls: string[] = [];
  const context = new Proxy(
    { measureText: () => ({ width: 40 }) },
    {
      get(target, name) {
        if (name in target) return target[name as keyof typeof target];
        return (...args: unknown[]) => calls.push(`${String(name)}(${args.length})`);
      },
      set(_target, name, value) {
        calls.push(`${String(name)}=${value}`);
        return true;
      },
    },
  );
  canvas.getContext = (() => context) as unknown as typeof canvas.getContext;
  (window as unknown as { Path2D: unknown }).Path2D = class {
    moveTo(): void {}
    lineTo(): void {}
  };
  (globalThis as unknown as { Path2D: unknown }).Path2D = (
    window as unknown as { Path2D: unknown }
  ).Path2D;
  const node = (id: string, x: number, color: number, group = 'tasks') => ({
    id,
    label: `${id}.md`,
    group,
    groupLabel: group,
    color,
    x,
    y: 0,
    r: 4,
    degree: 1,
    hub: true,
    shown: true,
  });
  const scene = {
    nodes: [
      node('a', 0, 1),
      node('b', 100, 0, ''),
      node('c', 3, 2, 'career'),
      { ...node('d', 9, 1), shown: false },
    ],
    edges: [
      { from: 'a', to: 'b', kind: 'link' as const, shown: true },
      { from: 'a', to: 'c', kind: 'suggestion' as const, shown: true },
      { from: 'b', to: 'c', kind: 'suggestion' as const, shown: true },
      { from: 'b', to: 'c', kind: 'link' as const, shown: true },
      { from: 'a', to: 'd', kind: 'link' as const, shown: true },
      { from: 'a', to: 'b', kind: 'link' as const, shown: false },
    ],
    view: { x: 10, y: 10, k: 1 },
    width: 200,
    height: 100,
    picked: 'a',
    near: new Set(['b']),
    focused: 'b',
    hovered: 'c',
    areas: true,
    groupLabels: new Map([['tasks', 'Tasks']]),
  };
  drawGraph(window as unknown as Window, canvas, scene);
  drawGraph(window as unknown as Window, canvas, { ...scene, picked: undefined, near: new Set() });
  expect(calls.filter((c) => c === 'arc(5)').length).toBeGreaterThan(6);
  expect(calls).toContain('ellipse(7)');
  expect(calls.filter((c) => c.startsWith('fillText')).length).toBeGreaterThan(2);
  const bare = doc.createElement('canvas');
  bare.getContext = (() => null) as unknown as typeof bare.getContext;
  drawGraph(window as unknown as Window, bare, scene);
});
