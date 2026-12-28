import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { calendarDesign, calendarMarkup, type Day, monthOf } from './calendar.ts';
import {
  ch,
  errorMessage,
  fieldColumn,
  fieldLabel,
  inputBox,
  lineRoom,
  ringLine,
} from './input-box.ts';

export const dateStates = [
  'empty',
  'filled',
  'hover',
  'focus',
  'pick-hover',
  'pick-focus',
  'error',
  'disabled',
  'open',
] as const;
export type DateState = (typeof dateStates)[number];

export type DateIcons = { calendar: Icon; close: Icon; left: Icon; right: Icon };

/** The calendar button inside the box, at its end: 32 by 32, the icon at 1.2em; a line when hovered, the ring when focused. */
function pickButton(theme: Theme, icon: Icon, state: string): FrameNode {
  const size = theme.num('control.min-size-small').value;
  return frame('pick', 'pick', [iconDesign(icon, 24, theme.color('text'), { instance: true })], {
    h: 'fix',
    v: 'fix',
    width: size,
    height: size,
    layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
      align: 'center',
      justify: 'center',
    }),
    radius: corners(theme),
    ...(state === 'pick-hover'
      ? {
          stroke: {
            paint: theme.color('text'),
            width: theme.num('border.width'),
            style: 'solid' as const,
            align: 'inner' as const,
          },
        }
      : {}),
    ...(state === 'pick-focus' ? { stroke: ringLine(theme) } : {}),
  });
}

/**
 * The box: a TextInput as wide as a date (10ch, its inset, the button and its room), the date in figures,
 * the calendar button at its end (gone when disabled). `value` is empty for the placeholder.
 */
export function dateBox(theme: Theme, icon: Icon, value: string, state: string): FrameNode {
  const disabled = state === 'disabled';
  const inset = theme.num('space.3');
  const button = theme.num('control.min-size-small').value;
  const width = ch(20) * 10 + inset.value + button + theme.num('space.2').value;
  const words = value
    ? text('value', value, theme.text('ui-body', disabled ? 'text-soft' : 'text'))
    : text('placeholder', 'dd/mm/yyyy', theme.text('ui-body', 'text-soft'));
  return inputBox(
    theme,
    'box',
    disabled ? [words] : [words, pickButton(theme, icon, state)],
    {
      error: state === 'error',
      disabled,
      hover: state === 'hover',
      focus: state === 'focus',
    },
    {
      h: 'fix',
      width,
      // The button sits 4px from the box's outer edge: 3 inside the line.
      layout: flex('row', px(0), [px(0), px(theme.num('space.1').value - 1), px(0), inset], {
        align: 'center',
        justify: 'space-between',
      }),
    },
  );
}

/** The box and, once the date is whole, its weekday said back beside it, small and soft. */
export function dateRow(
  theme: Theme,
  icon: Icon,
  value: string,
  state: string,
  weekday: string,
): FrameNode {
  const box = { ...dateBox(theme, icon, value, state), margin: lineRoom(theme) };
  const children: DesignNode[] = weekday
    ? [box, text('weekday', weekday, theme.text('ui-small', 'text-soft'))]
    : [box];
  return frame('date', 'date', children, {
    layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
  });
}

/** The month open under the field: today (the 28th) is the date in the box, so it is the pick. */
function todayPicked(): Day[][] {
  return monthOf('single').map((week) =>
    week.map((day) => {
      if (day.state === 'today') return { ...day, state: 'picked' as const };
      return day.state === 'picked' ? { ...day, state: 'default' as const } : day;
    }),
  );
}

function dateValueOf(state: DateState): string {
  if (state === 'empty') return '';
  return state === 'error' ? '31/02/2026' : '28/12/2026';
}

function weekdayOf(state: DateState): string {
  return ['empty', 'error'].includes(state) ? '' : 'Monday';
}

function dateInput(theme: Theme, icons: DateIcons, state: DateState): FrameNode {
  const children: DesignNode[] = [
    fieldLabel(theme, 'Due date'),
    dateRow(theme, icons.calendar, dateValueOf(state), state, weekdayOf(state)),
    ...(state === 'error' ? [errorMessage(theme, icons.close, 'Enter a date that exists')] : []),
    ...(state === 'open'
      ? [
          {
            ...calendarDesign(theme, { left: icons.left, right: icons.right }, todayPicked()),
            margin: lineRoom(theme),
          },
        ]
      : []),
  ];
  return fieldColumn(theme, 'field', children, { name: 'DateInput' });
}

/** DateInput: empty, filled with its weekday, hovered, focused, its button hovered or focused, an impossible date, disabled, open on its Calendar. */
export function dateInputSet(theme: Theme, icons: DateIcons): ComponentSet {
  const variants = dateStates.map((state) => ({
    props: [state],
    design: dateInput(theme, icons, state),
  }));
  return { key: 'date-input', name: 'DateInput', properties: ['State'], variants, width: 1100 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

/** A DateInput's HTML without its popover: the box and the weekday. */
export function dateInputMarkup(
  value: string,
  state: string,
  weekday: string,
  weekdayShown = true,
): string {
  const disabled = state === 'disabled';
  const inputAttrs = [
    value ? ` value="${value}"` : '',
    state === 'error' ? ' aria-invalid="true"' : '',
    disabled ? ' disabled' : '',
    state === 'hover' ? ' style="border-color: var(--feitio-color-accent-strong)"' : '',
    state === 'focus' ? ` style="${focusStyle}"` : '',
  ].join('');
  const pickStyles: Record<string, string> = {
    'pick-hover': ' style="border-color: var(--feitio-color-text)"',
    'pick-focus':
      ' style="outline: var(--feitio-focus-width) solid var(--feitio-color-accent); outline-offset: 0"',
  };
  const pick = `<button type="button" class="pick"${disabled ? ' disabled' : ''}${pickStyles[state] ?? ''}>${iconMarkup('calendar')}</button>`;
  const day = weekdayShown ? `<span class="weekday">${weekday}</span>` : '';
  return `<div class="feitio-date-input"><span class="box"><input class="feitio-input" type="text" placeholder="dd/mm/yyyy"${inputAttrs}>${pick}</span>${day}</div>`;
}

function dateFieldMarkup([state = 'filled']: readonly string[]): string {
  const s = state as DateState;
  const error =
    s === 'error'
      ? `<span class="feitio-error-message">${iconMarkup('close')}Enter a date that exists</span>`
      : '';
  const open = s === 'open' ? calendarMarkup(todayPicked(), false) : '';
  return `<div class="feitio-field" data-ref style="width: fit-content"><label class="feitio-label">Due date</label>${dateInputMarkup(dateValueOf(s), s, weekdayOf(s))}${error}${open}</div>`;
}

function dateInputSets(kit: Kit) {
  return [
    dateInputSet(kit.theme, {
      calendar: kit.icon('calendar'),
      close: kit.icon('close'),
      left: kit.icon('chevron-left'),
      right: kit.icon('chevron-right'),
    }),
  ];
}

function dateInputReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'date-input' ? dateFieldMarkup(props) : undefined;
}

export const dateInputComponent: ComponentDefinition = {
  name: 'DateInput',
  sets: dateInputSets,
  reference: dateInputReference,
};
