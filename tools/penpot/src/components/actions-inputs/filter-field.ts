import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode, PathNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { inputBox } from './input-box.ts';

const states = ['empty', 'filled', 'hover', 'focus', 'waiting', 'busy'] as const;
type State = (typeof states)[number];

/** The width the row is given: the box at its widest (22rem), the count's room (7em) and the gap. */
const width = 520;
const boxWidth = 352;

/**
 * An arc of a circle as cubic curves (one per quarter at most), in absolute SVG commands, from `start` to
 * `end` degrees, clockwise from three o'clock.
 */
export function arcPath(cx: number, cy: number, r: number, start: number, end: number): string {
  const steps = Math.ceil((end - start) / 90);
  const step = (end - start) / steps;
  const rad = Math.PI / 180;
  function at(deg: number): readonly [number, number] {
    return [cx + r * Math.cos(deg * rad), cy + r * Math.sin(deg * rad)];
  }
  const k = (4 / 3) * Math.tan((step * rad) / 4) * r;
  const [x0, y0] = at(start);
  const parts = [`M${x0.toFixed(3)} ${y0.toFixed(3)}`];
  for (let i = 0; i < steps; i++) {
    const a = start + i * step;
    const b = a + step;
    const [ax, ay] = at(a);
    const [bx, by] = at(b);
    const c1 = [ax - k * Math.sin(a * rad), ay + k * Math.cos(a * rad)];
    const c2 = [bx + k * Math.sin(b * rad), by - k * Math.cos(b * rad)];
    parts.push(
      `C${[c1[0], c1[1], c2[0], c2[1], bx, by].map((n) => (n as number).toFixed(3)).join(' ')}`,
    );
  }
  return parts.join(' ');
}

/** The stroke turning while an asynchronous search runs: 1em, a little more than half a circle, in ink. */
function spinner(theme: Theme): FrameNode {
  const size = 20;
  const r = 8.6 * (size / 24);
  const arc: PathNode = {
    kind: 'path',
    key: 'arc',
    name: 'arc',
    d: arcPath(size / 2, size / 2, r, -90, -90 + 0.62 * 360),
    h: 'fix',
    v: 'fix',
    width: size,
    height: size,
    at: { x: 0, y: 0 },
    stroke: {
      paint: theme.color('text'),
      width: px(2.4 * (size / 24)),
      style: 'solid',
      align: 'center',
      cap: 'round',
    },
  };
  return frame('busy', 'busy', [arc], { h: 'fix', v: 'fix', width: size, height: size });
}

function words(theme: Theme, state: State): DesignNode {
  return state === 'empty'
    ? text('placeholder', 'Filter posts', theme.text('ui-body', 'text-soft'))
    : text('value', 'design', theme.text('ui-body', 'text'));
}

/** The box: the search field, the spinner at its end while busy, and the line filling under it while the search waits. */
function filterBox(theme: Theme, state: State): FrameNode {
  const border = theme.num('border.width').value;
  const inset = theme.num('space.3');
  const input = inputBox(
    theme,
    'input',
    state === 'busy' ? [words(theme, state), spinner(theme)] : [words(theme, state)],
    { hover: state === 'hover', focus: state === 'focus' },
    {
      h: 'fix',
      v: 'fix',
      width: boxWidth - 2 * border,
      height: theme.num('control.min-size').value - 2 * border,
      at: { x: border, y: border },
      layout: flex('row', px(0), [px(0), px(inset.value - border), px(0), inset], {
        align: 'center',
        justify: 'space-between',
      }),
    },
  );
  const inside = theme.num('space.2').value;
  // Half way through the wait: the bar grows from the left, 3 lines under the box's edge.
  const wait = frame('wait', 'wait', [], {
    h: 'fix',
    v: 'fix',
    width: (boxWidth - 2 * inside) / 2,
    height: 2 * border,
    at: { x: inside, y: theme.num('control.min-size').value + border },
    fill: theme.color('text-soft'),
    radius: [px(border), px(border), px(border), px(border)],
  });
  return frame('box', 'box', state === 'waiting' ? [input, wait] : [input], {
    h: 'fix',
    v: 'fix',
    width: boxWidth,
    height: theme.num('control.min-size').value,
  });
}

function countOf(state: State): string {
  if (state === 'busy') return 'Searching…';
  return ['filled', 'focus', 'waiting'].includes(state) ? '3 / 12' : '';
}

function filterField(theme: Theme, state: State): FrameNode {
  const count = countOf(state);
  return frame(
    'filter',
    'FilterField',
    [
      filterBox(theme, state),
      frame(
        'count',
        'count',
        count ? [text('words', count, theme.text('ui-small', 'text-soft'))] : [],
        {
          h: 'fix',
          width: 112,
          layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]),
        },
      ),
    ],
    {
      h: 'fix',
      width,
      layout: flex('row', theme.num('space.4'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    },
  );
}

/** FilterField: empty, typed with the count of what is left, hovered, focused, waiting (the line filling), busy (the spinner and its words). */
export function filterFieldSet(theme: Theme): ComponentSet {
  const variants = states.map((state) => ({ props: [state], design: filterField(theme, state) }));
  return { key: 'filter-field', name: 'FilterField', properties: ['State'], variants, width: 1200 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const busySvg =
  '<svg class="busy" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M12 3.4C16.9 3.2 20.7 7.1 20.6 12C20.5 16.7 16.7 20.6 12 20.6C7.2 20.6 3.4 16.8 3.4 12.1C3.4 7.6 6.9 3.9 11.4 3.5" /></svg>';

function filterFieldMarkup([state = 'filled']: readonly string[]): string {
  const s = state as State;
  const value = s === 'empty' ? '' : ' value="design"';
  const inputStyle: Record<string, string> = {
    hover: ' style="border-color: var(--feitio-color-accent-strong)"',
    focus: ` style="${focusStyle}"`,
  };
  const waitStyle = s === 'waiting' ? ' style="opacity: 1; scale: 0.5 1"' : '';
  const busyStyle =
    s === 'busy' ? busySvg.replace('class="busy"', 'class="busy" style="opacity: 1"') : busySvg;
  return `<div class="feitio-filter" data-ref style="width: ${width}px"><span class="box"><input class="feitio-input" type="search" placeholder="Filter posts"${value}${inputStyle[s] ?? ''}><span class="wait" aria-hidden="true"${waitStyle}></span>${busyStyle}</span><span class="count">${countOf(s)}</span></div>`;
}

function filterFieldSets(kit: Kit) {
  return [filterFieldSet(kit.theme)];
}

function filterFieldReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'filter-field' ? filterFieldMarkup(props) : undefined;
}

export const filterFieldComponent: ComponentDefinition = {
  name: 'FilterField',
  sets: filterFieldSets,
  reference: filterFieldReference,
};
