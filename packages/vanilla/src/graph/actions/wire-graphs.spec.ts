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
<div class="foot"><ul class="legend"><li data-group="tasks" data-label="Tasks">Tasks</li></ul><button type="button" data-table-switch data-table-words="Show as a table" data-drawing-words="Show as a drawing">Show as a table</button></div>
<div class="tables"><table><tbody data-nodes>${nodes}</tbody></table><table><tbody data-edges>${edges}</tbody></table></div></div>`;
}

/**
 * A page with the graph. With motion, the frames wait in a queue that frames() runs, each so many
 * milliseconds after the last; without it (the page asks for reduced motion), everything lands at once.
 */
function page(attributes = '', motion = false) {
  const window = new HappyWindow(
    motion ? {} : { settings: { device: { prefersReducedMotion: 'reduce' } } },
  );
  const queue: ((time: number) => void)[] = [];
  let time = 0;
  if (motion)
    (window as unknown as { requestAnimationFrame: unknown }).requestAnimationFrame = (
      callback: (time: number) => void,
    ) => queue.push(callback);
  /** Runs up to n frames; how many there were, so a test sees the loop stop. */
  function frames(n = 200, dt = 16): number {
    let ran = 0;
    while (queue.length && ran < n) {
      time += dt;
      for (const callback of queue.splice(0)) callback(time);
      ran += 1;
    }
    return ran;
  }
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
  function at(x: number, y: number): string | undefined {
    pointer('pointerdown', x, y, 9);
    pointer('pointerup', x, y, 9);
    const id = graph.dataset.picked;
    pointer('pointerdown', -900, -900, 9);
    pointer('pointerup', -900, -900, 9);
    return id;
  }
  return { window, doc, graph, canvas, picks, pointer, key, said, frames, queue, at };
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

test('dragging the background pans instead of picking; hovering a dot shows its name and group', () => {
  const { graph, pointer } = page();
  pointer('pointerdown', 130, 130);
  pointer('pointermove', 180, 130);
  pointer('pointerup', 180, 130);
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

test('the table switch shows the tables in place of the drawing, and says how to come back', () => {
  const { graph } = page();
  const button = graph.querySelector('[data-table-switch]') as HTMLElement;
  button.click();
  expect(graph.hasAttribute('data-table')).toBe(true);
  expect(button.textContent).toBe('Show as a drawing');
  button.click();
  expect(graph.hasAttribute('data-table')).toBe(false);
  expect(button.textContent).toBe('Show as a table');
  // Without its words, the switch keeps its own.
  delete button.dataset.drawingWords;
  button.click();
  expect(button.textContent).toBe('Show as a table');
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

test('with reduced motion, dragging a dot moves only it, at once; Fit puts it back', () => {
  const { pointer, at } = page();
  pointer('pointerdown', 100, 100);
  pointer('pointermove', 103, 100);
  pointer('pointermove', 100, 300);
  pointer('pointerup', 100, 300);
  expect(at(100, 300)).toBe('hub');
  expect(at(100, 100)).toBeUndefined();
  // Its neighbours did not move.
  expect(at(160, 100)).toBe('right');
  expect(at(100, 160)).toBe('down');
  pointer('pointerdown', 100, 300);
  pointer('pointercancel', 100, 300);
});

test('on the first paint the dots settle into their places, then no frame is asked for', () => {
  const { at, frames, queue } = page('', true);
  // Gathered toward the middle at first.
  expect(at(100, 100)).toBeUndefined();
  const ran = frames();
  expect(ran).toBeGreaterThan(30);
  expect(ran).toBeLessThan(60);
  expect(queue.length).toBe(0);
  expect(at(100, 100)).toBe('hub');
  expect(at(400, 400)).toBe('far');
});

test('a zoom eases to the very view an instant zoom reaches', () => {
  const still = page();
  const moving = page('', true);
  moving.frames();
  for (const p of [still, moving]) {
    (p.graph.querySelector('[data-zoom="in"]') as HTMLElement).click();
    (p.graph.querySelector('[data-zoom="in"]') as HTMLElement).click();
  }
  // Under way: not there yet.
  moving.frames(2);
  expect(moving.at(160 * 1.96, 100 * 1.96)).toBeUndefined();
  moving.frames();
  expect(moving.queue.length).toBe(0);
  for (const p of [still, moving]) {
    expect(p.at(160 * 1.96, 100 * 1.96)).toBe('right');
    p.key('-');
    p.key('+');
  }
  moving.frames();
  expect(moving.at(160 * 1.96, 100 * 1.96)).toBe('right');
  // Fit, by the key too.
  moving.key('0');
  moving.frames();
  expect(moving.at(160, 100)).toBe('right');
});

test('wheel steps glide into one zoom around the pointer; dragging the drawing follows at once', () => {
  const { canvas, window, at, frames, pointer } = page('', true);
  frames();
  for (const deltaY of [-100, -100, -146.57359]) {
    const wheel = new window.WheelEvent('wheel', { deltaY, cancelable: true });
    Object.defineProperties(wheel, { clientX: { value: 0 }, clientY: { value: 0 } });
    canvas.dispatchEvent(wheel as unknown as Event);
  }
  frames(3);
  // Dragging while it glides moves the drawing with the pointer and the zoom goes on.
  pointer('pointerdown', 700, 700);
  pointer('pointermove', 710, 700);
  pointer('pointermove', 700, 700);
  pointer('pointerup', 700, 700);
  frames();
  expect(at(320, 200)).toBe('right');
  // Lines count as sixteen pixels each; a pinch on a trackpad (Ctrl) as more.
  for (const [deltaY, deltaMode, ctrlKey] of [
    [10, 1, false],
    [-32, 0, true],
    [0, 2, false],
  ] as const) {
    const wheel = new window.WheelEvent('wheel', { deltaY, cancelable: true });
    Object.defineProperties(wheel, {
      clientX: { value: 0 },
      clientY: { value: 0 },
      deltaMode: { value: deltaMode },
      ctrlKey: { value: ctrlKey },
    });
    canvas.dispatchEvent(wheel as unknown as Event);
  }
  frames();
  expect(at(320, 200)).toBe('right');
});

test('a dragged dot pulls its neighbours along, stays where it is dropped, and the drawing rests', () => {
  const { pointer, at, frames, queue, graph } = page('', true);
  frames();
  pointer('pointerdown', 100, 100);
  for (let y = 102; y <= 300; y += 22) {
    pointer('pointermove', 100, y);
    frames(1);
  }
  frames(20);
  pointer('pointerup', 100, 300);
  expect(graph.dataset.picked).toBeUndefined();
  // Its neighbours followed: they left their places, toward it.
  expect(at(160, 100)).toBeUndefined();
  expect(at(100, 160)).toBeUndefined();
  const ran = frames(400);
  expect(ran).toBeLessThan(400);
  expect(queue.length).toBe(0);
  expect(at(100, 300)).toBe('hub');
  // Fit brings every dot home.
  (graph.querySelector('[data-zoom="fit"]') as HTMLElement).click();
  frames();
  expect(at(100, 100)).toBe('hub');
  expect(at(160, 100)).toBe('right');
  // A drag that a second finger turns into a pinch lets the dot go.
  pointer('pointerdown', 100, 100, 1);
  pointer('pointermove', 100, 120, 1);
  pointer('pointerdown', 300, 300, 2);
  pointer('pointermove', 310, 300, 2);
  pointer('pointermove', 320, 300, 2);
  pointer('pointerup', 320, 300, 2);
  pointer('pointerup', 100, 120, 1);
  expect(frames(400)).toBeLessThan(400);
  // A drag cut short (the pointer cancelled) lets go too.
  (graph.querySelector('[data-zoom="fit"]') as HTMLElement).click();
  frames();
  pointer('pointerdown', 100, 100, 3);
  pointer('pointermove', 100, 140, 3);
  pointer('pointercancel', 100, 140, 3);
  expect(frames(400)).toBeLessThan(400);
});

test('a pick and a hover cross over in a few frames; a pick from the page too', async () => {
  const { pointer, frames, queue, graph, at } = page('', true);
  frames();
  pointer('pointermove', 160, 100, 7);
  const hovering = frames();
  expect(hovering).toBeGreaterThan(5);
  expect(hovering).toBeLessThan(15);
  expect(at(160, 100)).toBe('right');
  frames();
  graph.dataset.picked = 'down';
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(frames()).toBeGreaterThan(5);
  expect(queue.length).toBe(0);
});

test('the local view moves the dots to their new places', async () => {
  const { graph, frames, at } = page('', true);
  frames();
  graph.dataset.focus = 'right';
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(frames()).toBeGreaterThan(30);
  // Laid out by its own links, around the focus.
  expect(at(160, 100)).toBeUndefined();
  delete graph.dataset.focus;
  await new Promise((resolve) => setTimeout(resolve, 0));
  frames();
  expect(at(160, 100)).toBe('right');
  expect(at(400, 400)).toBe('far');
});
