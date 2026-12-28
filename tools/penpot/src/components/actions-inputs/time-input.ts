import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { ch, errorMessage, fieldColumn, inputBox, lineRoom } from './input-box.ts';

const states = ['empty', 'filled', 'focus', 'error'] as const;
type State = (typeof states)[number];

/** The values each state shows: empty boxes, a time, a minute out of range. */
function valuesOf(state: State, cycle: string): [string, string] {
  if (state === 'empty') return ['', ''];
  if (state === 'error') return ['09', '75'];
  return cycle === '12' ? ['09', '30'] : ['21', '30'];
}

/** One part (hour or minute): 2ch wide, the digits centred; focused, a wash of the accent; wrong, in the error colour, underlined. */
function segment(
  theme: Theme,
  key: string,
  value: string,
  focused: boolean,
  wrong: boolean,
): FrameNode {
  const style = theme.text('ui-body', wrong ? 'error' : 'text');
  const accent = theme.color('accent').value;
  return frame(
    key,
    key,
    value ? [text('digits', value, wrong ? { ...style, underline: true } : style)] : [],
    {
      h: 'fix',
      width: 2 * ch(20),
      minH: 27.2,
      layout: flex('row', px(0), [px(1.6), px(0), px(1.6), px(0)], {
        align: 'center',
        justify: 'center',
      }),
      radius: [px(4), px(4), px(4), px(4)],
      ...(focused ? { fill: { value: { ...accent, opacity: 0.18 } } } : {}),
    },
  );
}

/** The AM/PM button: small and bold, a hairline around it, 8px after the minute. */
function period(theme: Theme, word: string): FrameNode {
  const inline = theme.num('space.2');
  return frame('period', 'period', [text('word', word, theme.text('ui-small-bold', 'text'))], {
    layout: flex('row', px(0), [px(1.6), inline, px(1.6), inline], { align: 'center' }),
    stroke: line(theme, theme.color('line')),
    radius: [px(4), px(4), px(4), px(4)],
    margin: lineRoom(theme, [0, 0, 0, inline.value]),
  });
}

function timeField(theme: Theme, cycle: string, state: State): FrameNode {
  const [hour, minute] = valuesOf(state, cycle);
  const inset = theme.num('space.3');
  const children: DesignNode[] = [
    segment(theme, 'hour', hour, state === 'focus', false),
    text('colon', ':', theme.text('ui-body-bold', 'text')),
    segment(theme, 'minute', minute, false, state === 'error'),
    ...(cycle === '12' ? [period(theme, 'PM')] : []),
  ];
  return inputBox(
    theme,
    'time',
    children,
    { error: state === 'error', focus: state === 'focus' },
    {
      name: 'TimeInput',
      layout: flex(
        'row',
        px(2.4),
        [px(0), cycle === '12' ? theme.num('space.2') : inset, px(0), inset],
        {
          align: 'center',
        },
      ),
    },
  );
}

function timeInput(theme: Theme, close: Icon, cycle: string, state: State): FrameNode {
  const field = timeField(theme, cycle, state);
  if (state !== 'error') return field;
  return fieldColumn(
    theme,
    'field',
    [
      { ...field, margin: lineRoom(theme) },
      errorMessage(theme, close, 'Use a minute from 00 to 59'),
    ],
    {
      name: 'TimeInput',
    },
  );
}

/** TimeInput: hour and minute in one box, in 24 hours or 12 with AM/PM; empty, filled, focused (the hour), with a wrong minute. */
export function timeInputSet(theme: Theme, close: Icon): ComponentSet {
  const variants = ['24', '12'].flatMap((cycle) =>
    states.map((state) => ({
      props: [cycle, state],
      design: timeInput(theme, close, cycle, state),
    })),
  );
  return {
    key: 'time-input',
    name: 'TimeInput',
    properties: ['Cycle', 'State'],
    variants,
    width: 760,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function timeInputMarkup([cycle = '24', state = 'filled']: readonly string[]): string {
  const [hour, minute] = valuesOf(state as State, cycle);
  const focus = state === 'focus' ? ` style="${focusStyle}"` : '';
  const hourStyle =
    state === 'focus'
      ? ' style="background: color-mix(in oklch, var(--feitio-color-accent) 18%, transparent)"'
      : '';
  const invalid = state === 'error' ? ' aria-invalid="true"' : '';
  const periodButton = cycle === '12' ? '<button type="button" class="period">PM</button>' : '';
  const box = `<div class="feitio-time-field" data-hour-cycle="${cycle}"${state === 'error' ? '' : ' data-ref'}${focus}><input class="seg" inputmode="numeric" maxlength="2" value="${hour}"${hourStyle}><span class="sep" aria-hidden="true">:</span><input class="seg" inputmode="numeric" maxlength="2" value="${minute}"${invalid}>${periodButton}</div>`;
  return state === 'error'
    ? `<div class="feitio-field" data-ref style="width: fit-content">${box}<span class="feitio-error-message">${iconMarkup('close')}Use a minute from 00 to 59</span></div>`
    : box;
}

function timeInputSets(kit: Kit) {
  return [timeInputSet(kit.theme, kit.icon('close'))];
}

function timeInputReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'time-input' ? timeInputMarkup(props) : undefined;
}

export const timeInputComponent: ComponentDefinition = {
  name: 'TimeInput',
  sets: timeInputSets,
  reference: timeInputReference,
};
