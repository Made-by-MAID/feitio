import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, Stroke, TextStyle } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { ringLine } from './input-box.ts';

/** How a day of the month is drawn: the states of `.feitio-calendar td button`. */
export type DayState =
  | 'default'
  | 'hover'
  | 'focus'
  | 'today'
  | 'picked'
  | 'between'
  | 'outside'
  | 'disabled';

export const dayStates: readonly DayState[] = [
  'default',
  'hover',
  'focus',
  'today',
  'picked',
  'between',
  'outside',
  'disabled',
];

/** A day: its number and its state. */
export type Day = { readonly n: number; readonly state: DayState };

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** December 2026 from Sunday (with the end of November and the start of January), as Feitio's Calendar lays it out. */
function december(stateOf: (n: number, outside: boolean) => DayState): Day[][] {
  const numbers = [
    [29, 30, 1, 2, 3, 4, 5],
    [6, 7, 8, 9, 10, 11, 12],
    [13, 14, 15, 16, 17, 18, 19],
    [20, 21, 22, 23, 24, 25, 26],
    [27, 28, 29, 30, 31, 1, 2],
  ];
  return numbers.map((week, w) =>
    week.map((n) => {
      const outside = (w === 0 && n > 20) || (w === 4 && n < 7);
      return { n, state: stateOf(n, outside) };
    }),
  );
}

/** The months each mode shows: one day picked; a range (its two ends in ink, the days between raised); limits (days out of range soft). */
export function monthOf(mode: string): Day[][] {
  if (mode === 'range')
    return december((n, outside) => {
      if (outside) return 'outside';
      if (n === 8 || n === 12) return 'picked';
      if (n > 8 && n < 12) return 'between';
      return n === 28 ? 'today' : 'default';
    });
  if (mode === 'limits')
    return december((n, outside) => {
      if (outside || n < 3 || n > 30) return 'disabled';
      if (n === 17) return 'picked';
      return n === 28 ? 'today' : 'default';
    });
  return december((n, outside) => {
    if (outside) return 'outside';
    if (n === 17) return 'picked';
    return n === 28 ? 'today' : 'default';
  });
}

function heavy(theme: Theme, colour: string): TextStyle {
  return {
    ...theme.text('ui-small', colour),
    weight: theme.num('font-weight.heavy').value,
    typography: undefined,
  };
}

function inner(theme: Theme, colour: string): Stroke {
  return {
    paint: theme.color(colour),
    width: theme.num('border.width'),
    style: 'solid',
    align: 'inner',
  };
}

/** A day's button: 44 by 44, its line inside (a transparent border until hovered or today). */
export function dayButton(theme: Theme, day: Day, key = `d${day.n}`): FrameNode {
  const { n, state } = day;
  const picked = state === 'picked';
  const soft = state === 'outside' || state === 'disabled';
  const style = picked
    ? heavy(theme, 'surface')
    : theme.text('ui-small', soft ? 'text-soft' : 'text');
  const size = theme.num('control.min-size').value;
  const lines: Partial<Record<DayState, string>> = {
    hover: 'text-soft',
    today: 'text',
    picked: 'text',
  };
  const lineColour = lines[state];
  return frame(key, String(n), [text('number', String(n), style)], {
    h: 'fix',
    v: 'fix',
    width: size,
    height: size,
    layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
      align: 'center',
      justify: 'center',
    }),
    ...(state === 'between' ? { fill: theme.color('surface-raised') } : { radius: corners(theme) }),
    ...(picked ? { fill: theme.color('text') } : {}),
    ...(lineColour ? { stroke: inner(theme, lineColour) } : {}),
    ...(state === 'focus' ? { stroke: ringLine(theme) } : {}),
  });
}

/** The arrows to the months around: 32 by 32, the chevron at 1.2em; a line when hovered, the ring on the line when focused. */
export function monthButton(theme: Theme, icon: Icon, key: string, state = 'default'): FrameNode {
  const size = theme.num('control.min-size-small').value;
  return frame(key, key, [iconDesign(icon, 19.2, theme.color('text'), { instance: true })], {
    h: 'fix',
    v: 'fix',
    width: size,
    height: size,
    layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
      align: 'center',
      justify: 'center',
    }),
    radius: corners(theme),
    ...(state === 'hover' ? { stroke: inner(theme, 'text') } : {}),
    ...(state === 'focus' ? { stroke: ringLine(theme) } : {}),
  });
}

/** A Calendar: lifted paper, the month's title between its arrows, the weekdays and the weeks. */
export function calendarDesign(
  theme: Theme,
  chevrons: { left: Icon; right: Icon },
  weeks: readonly (readonly Day[])[],
): FrameNode {
  const zero = px(0);
  const head = frame(
    'head',
    'head',
    [
      monthButton(theme, chevrons.left, 'prev'),
      text('title', 'December 2026', heavy(theme, 'text')),
      monthButton(theme, chevrons.right, 'next'),
    ],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.2'), [zero, zero, zero, zero], {
        align: 'center',
        justify: 'space-between',
      }),
    },
  );
  const cell = theme.num('control.min-size').value;
  const heads = frame(
    'weekdays',
    'weekdays',
    weekdays.map((d) =>
      frame(d, d, [text('word', d, theme.text('ui-small-bold', 'text-soft'))], {
        h: 'fix',
        width: cell,
        layout: flex('row', zero, [zero, zero, theme.num('space.1'), zero], { justify: 'center' }),
      }),
    ),
    { layout: flex('row', zero, [zero, zero, zero, zero]) },
  );
  const rows = weeks.map((week, w) =>
    frame(
      `week${w + 1}`,
      `week ${w + 1}`,
      week.map((day, i) => dayButton(theme, day, `d${i + 1}`)),
      {
        layout: flex('row', zero, [
          theme.num('border.width'),
          zero,
          theme.num('border.width'),
          zero,
        ]),
      },
    ),
  );
  const inset = theme.num('space.3');
  return frame(
    'calendar',
    'Calendar',
    [
      head,
      frame('month', 'month', [heads, ...rows], {
        layout: flex('column', zero, [zero, zero, zero, zero]),
      }),
    ],
    {
      layout: flex('column', theme.num('space.2'), [inset, inset, inset, inset]),
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
      shadows: [theme.shadow('lift')],
    },
  );
}

/** Calendar: a month with one day picked, a range, or limits; and a day's and an arrow's every state. */
export function calendarSets(theme: Theme, left: Icon, right: Icon): ComponentSet[] {
  const month: ComponentSet = {
    key: 'calendar',
    name: 'Calendar',
    properties: ['Mode'],
    variants: ['single', 'range', 'limits'].map((mode) => ({
      props: [mode],
      design: calendarDesign(theme, { left, right }, monthOf(mode)),
    })),
    width: 1200,
  };
  const day: ComponentSet = {
    key: 'calendar-day',
    name: 'Calendar day',
    properties: ['State'],
    variants: dayStates.map((state) => ({
      props: [state],
      design: dayButton(theme, { n: 17, state }, 'day'),
    })),
    width: 640,
  };
  const arrow: ComponentSet = {
    key: 'calendar-arrow',
    name: 'Calendar arrow',
    properties: ['State'],
    variants: ['default', 'hover', 'focus'].map((state) => ({
      props: [state],
      design: monthButton(theme, right, 'next', state),
    })),
    width: 400,
  };
  return [month, day, arrow];
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const focusZero =
  'position: relative; outline: var(--feitio-focus-width) solid var(--feitio-color-accent); outline-offset: 0';

function dayAttrs(state: DayState): string {
  const attrs: Record<DayState, string> = {
    default: ' aria-pressed="false"',
    hover: ' aria-pressed="false" style="border-color: var(--feitio-color-text-soft)"',
    focus: ` aria-pressed="false" style="${focusZero}"`,
    today: ' aria-pressed="false" aria-current="date"',
    picked: ' aria-pressed="true"',
    between: ' aria-pressed="false" data-range="between"',
    outside: ' aria-pressed="false" data-outside',
    disabled: ' aria-pressed="false" disabled',
  };
  return attrs[state];
}

/** A day's button as Feitio writes it. */
export function dayMarkup(day: Day): string {
  return `<button type="button"${dayAttrs(day.state)}>${day.n}</button>`;
}

function arrowMarkup(cls: string, icon: string, state = 'default'): string {
  const styles: Record<string, string> = {
    hover: ' style="border-color: var(--feitio-color-text)"',
    focus: ` style="${focusZero}"`,
  };
  return `<button type="button" class="${cls}"${styles[state] ?? ''}>${iconMarkup(icon)}</button>`;
}

/** The Calendar's HTML for a month of days; `ref` marks it as the compared element. */
export function calendarMarkup(weeks: readonly (readonly Day[])[], ref = true): string {
  const head = `<div class="head">${arrowMarkup('prev', 'chevron-left')}<span class="title">December 2026</span>${arrowMarkup('next', 'chevron-right')}</div>`;
  const ths = weekdays.map((d) => `<th scope="col">${d}</th>`).join('');
  const body = weeks
    .map((week) => `<tr>${week.map((day) => `<td>${dayMarkup(day)}</td>`).join('')}</tr>`)
    .join('');
  return `<div class="feitio-calendar"${ref ? ' data-ref' : ''}>${head}<table><thead><tr>${ths}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function calendarReference(
  setKey: string,
  [state = 'default']: readonly string[],
): string | undefined {
  if (setKey === 'calendar') return calendarMarkup(monthOf(state));
  if (setKey === 'calendar-day')
    return `<div class="feitio-calendar" style="all: unset; display: block; font: var(--feitio-font-weight-medium) var(--feitio-font-size-small) var(--feitio-font-ui)"><table style="border-collapse: collapse"><tbody><tr><td style="padding: 0">${dayMarkup({ n: 17, state: state as DayState }).replace('<button', '<button data-ref')}</td></tr></tbody></table></div>`;
  if (setKey === 'calendar-arrow')
    return `<div class="feitio-calendar" style="all: unset; display: block"><div class="head">${arrowMarkup('next', 'chevron-right', state).replace('<button', '<button data-ref')}</div></div>`;
  return undefined;
}

function calendarComponentSets(kit: Kit) {
  return calendarSets(kit.theme, kit.icon('chevron-left'), kit.icon('chevron-right'));
}

export const calendarComponent: ComponentDefinition = {
  name: 'Calendar',
  sets: calendarComponentSets,
  reference: calendarReference,
};
