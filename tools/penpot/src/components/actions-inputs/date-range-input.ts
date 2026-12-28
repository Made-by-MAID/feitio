import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { calendarDesign, calendarMarkup, monthOf } from './calendar.ts';
import { type DateIcons, dateInputMarkup, dateRow } from './date-input.ts';
import { errorMessage, fieldColumn, fieldLabel, lineRoom } from './input-box.ts';

const states = ['empty', 'filled', 'hint', 'error', 'disabled', 'open'] as const;
type State = (typeof states)[number];

/** The width the pair is given: both boxes and the count of days fit on one line. */
const width = 420;
const hint = 'Any day in December';
const orderError = 'The end (05/12/2026) comes before the start (08/12/2026).';

function datesOf(state: State): [string, string] {
  if (state === 'empty') return ['', ''];
  return state === 'error' ? ['08/12/2026', '05/12/2026'] : ['08/12/2026', '12/12/2026'];
}

function daysOf(state: State): string {
  return ['empty', 'error'].includes(state) ? '' : '5 days';
}

function dateField(
  theme: Theme,
  icons: DateIcons,
  key: string,
  label: string,
  value: string,
  state: string,
): FrameNode {
  return fieldColumn(theme, key, [
    fieldLabel(theme, label),
    dateRow(theme, icons.calendar, value, state, ''),
  ]);
}

function dateRange(theme: Theme, icons: DateIcons, state: State): FrameNode {
  const [from, to] = datesOf(state);
  const fieldState = state === 'disabled' ? 'disabled' : 'filled';
  const days = daysOf(state);
  const row = frame(
    'pair',
    'pair',
    [
      dateField(theme, icons, 'from', 'From', from, fieldState),
      dateField(theme, icons, 'to', 'To', to, state === 'error' ? 'error' : fieldState),
      ...(days
        ? [
            text('days', days, theme.text('ui-small', 'text-soft'), {
              margin: [0, 0, theme.num('space.2').value, 0],
            }),
          ]
        : []),
    ],
    { layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)], { align: 'end' }) },
  );
  const children: DesignNode[] = [
    ...(state === 'hint' ? [text('hint', hint, theme.text('ui-small', 'text-soft'))] : []),
    row,
    ...(state === 'error' ? [errorMessage(theme, icons.close, orderError, 'order-error')] : []),
    ...(state === 'open'
      ? [
          {
            ...calendarDesign(theme, { left: icons.left, right: icons.right }, monthOf('range')),
            margin: lineRoom(theme),
          },
        ]
      : []),
  ];
  return frame('range', 'DateRangeInput', children, {
    h: 'fix',
    width,
    layout: flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)]),
  });
}

/** DateRangeInput: two dates sharing one Calendar; empty, filled with the count of days, with a hint, the end before the start, disabled, open on the range. */
export function dateRangeInputSet(theme: Theme, icons: DateIcons): ComponentSet {
  const variants = states.map((state) => ({
    props: [state],
    design: dateRange(theme, icons, state),
  }));
  return {
    key: 'date-range-input',
    name: 'DateRangeInput',
    properties: ['State'],
    variants,
    width: 1000,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function fieldMarkup(label: string, value: string, state: string): string {
  return `<div class="feitio-field"><label class="feitio-label">${label}</label>${dateInputMarkup(value, state, '', false)}</div>`;
}

function dateRangeMarkup([state = 'filled']: readonly string[]): string {
  const s = state as State;
  const [from, to] = datesOf(s);
  const fieldState = s === 'disabled' ? 'disabled' : 'filled';
  const hintHtml = s === 'hint' ? `<span class="feitio-hint">${hint}</span>` : '';
  const error =
    s === 'error'
      ? `<span class="feitio-error-message order-error">${iconMarkup('close')}<span class="words">${orderError}</span></span>`
      : '';
  const open =
    s === 'open'
      ? `<div style="flex-basis: 100%">${calendarMarkup(monthOf('range'), false)}</div>`
      : '';
  return `<div class="feitio-date-range" data-ref style="width: ${width}px">${hintHtml}${fieldMarkup('From', from, fieldState)}${fieldMarkup('To', to, s === 'error' ? 'error' : fieldState)}<span class="days">${daysOf(s)}</span>${error}${open}</div>`;
}

function dateRangeInputSets(kit: Kit) {
  return [
    dateRangeInputSet(kit.theme, {
      calendar: kit.icon('calendar'),
      close: kit.icon('close'),
      left: kit.icon('chevron-left'),
      right: kit.icon('chevron-right'),
    }),
  ];
}

function dateRangeInputReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'date-range-input' ? dateRangeMarkup(props) : undefined;
}

export const dateRangeInputComponent: ComponentDefinition = {
  name: 'DateRangeInput',
  sets: dateRangeInputSets,
  reference: dateRangeInputReference,
};
