import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode, TextStyle } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { inputBox, lineRoom } from './input-box.ts';

/** The width a Combobox is given (it takes the line, up to 28rem). */
export const comboWidth = 360;

/** The box's look: hovered, focused (the ring around the box), wrong, disabled. */
export type BoxState = { hover?: boolean; focus?: boolean; error?: boolean; disabled?: boolean };

/** One option of the list: its words, the part that matches what was typed, whether it is the active one or a pick. */
export type Option = {
  readonly words: string;
  readonly match?: string;
  readonly active?: boolean;
  readonly chosen?: boolean;
};

function weighted(theme: Theme, colour: string, weight: string): TextStyle {
  return {
    ...theme.text('ui-body', colour),
    weight: theme.num(`font-weight.${weight}`).value,
    typography: undefined,
  };
}

/** An option's words, the part that matches in heavy type (a mark), the rest medium, or bold when it is a pick. */
function optionWords(theme: Theme, option: Option): DesignNode[] {
  const base = option.chosen ? weighted(theme, 'text', 'bold') : theme.text('ui-body', 'text');
  const at = option.match ? option.words.toLowerCase().indexOf(option.match.toLowerCase()) : -1;
  if (at < 0) return [text('words', option.words, base)];
  const end = at + (option.match as string).length;
  const parts: [string, string, TextStyle][] = [
    ['before', option.words.slice(0, at), base],
    ['mark', option.words.slice(at, end), weighted(theme, 'text', 'heavy')],
    ['after', option.words.slice(end), base],
  ];
  return parts.filter(([, words]) => words).map(([key, words, style]) => text(key, words, style));
}

/** An option: as tall as a control, inset like a field, raised paper when it is the active one. */
export function optionRow(theme: Theme, option: Option, key: string): FrameNode {
  const inset = theme.num('space.3');
  return frame(key, option.words, optionWords(theme, option), {
    h: 'fill',
    minH: theme.num('control.min-size').value,
    layout: flex('row', px(0), [px(0), inset, px(0), inset], { align: 'center' }),
    radius: corners(theme),
    ...(option.active ? { fill: theme.color('surface-raised') } : {}),
  });
}

/** The list under the field: lifted paper, the options and, when it has words, the note in soft ink. */
export function popList(
  theme: Theme,
  options: readonly Option[],
  note = '',
  width: number | 'fill' = 'fill',
): FrameNode {
  const space = theme.num('space.1');
  const children: DesignNode[] = options.map((o, i) => optionRow(theme, o, `option${i + 1}`));
  if (note)
    children.push(
      frame(
        'note',
        'note',
        [text('words', note, theme.text('ui-body', 'text-soft'), { h: 'fill' })],
        {
          h: 'fill',
          layout: flex('row', px(0), [
            theme.num('space.2'),
            theme.num('space.3'),
            theme.num('space.2'),
            theme.num('space.3'),
          ]),
        },
      ),
    );
  return frame('pop', 'list', children, {
    ...(width === 'fill' ? { h: 'fill' as const } : { h: 'fix' as const, width }),
    layout: flex('column', px(0), [space, space, space, space]),
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('text')),
    radius: corners(theme),
    shadows: [theme.shadow('lift')],
    margin: lineRoom(theme),
  });
}

/** The text field inside the box: no line of its own, at least a small control tall, taking the room left. */
export function comboInput(
  theme: Theme,
  value: string,
  placeholder: string,
  disabled = false,
): FrameNode {
  const words = value
    ? [text('value', value, theme.text('ui-body', disabled ? 'text-soft' : 'text'))]
    : placeholder
      ? [text('placeholder', placeholder, theme.text('ui-body', 'text-soft'))]
      : [];
  return frame('input', 'input', words, {
    h: 'fill',
    minH: theme.num('control.min-size-small').value,
    layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], { align: 'center' }),
  });
}

/** The box around what is typed (and a MultiSelector's picks): a field's line and paper, a little inset above and below. */
export function comboBox(
  theme: Theme,
  children: DesignNode[],
  state: BoxState,
  gap = theme.num('space.2'),
): FrameNode {
  const space = theme.num('space.1');
  const inset = theme.num('space.3');
  return inputBox(theme, 'box', children, state, {
    h: 'fill',
    layout: flex('row', gap, [space, inset, space, inset], { align: 'center' }),
    margin: lineRoom(theme),
  });
}

/** The Combobox itself: its pieces one under the other, 4px apart, as wide as it is given. */
export function comboColumn(
  theme: Theme,
  name: string,
  children: DesignNode[],
  width?: number,
): FrameNode {
  return frame('combobox', name, children, {
    ...(width === undefined ? {} : { h: 'fix' as const, width }),
    layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]),
  });
}

const states = [
  'empty',
  'filled',
  'hover',
  'focus',
  'open',
  'nothing',
  'error',
  'disabled',
] as const;
const filterStates = ['off', 'on', 'open'] as const;

const typed: Record<string, string> = {
  filled: 'Design',
  open: 'de',
  nothing: 'xq',
  disabled: 'Design',
};

const matches: readonly Option[] = [
  { words: 'Design', match: 'de', active: true },
  { words: 'Decisions', match: 'de' },
  { words: 'Product design', match: 'de' },
];

const nothingNote = 'Nothing called “xq”. Check the spelling.';

function searchCombobox(theme: Theme, search: Icon, state: string): FrameNode {
  const disabled = state === 'disabled';
  const box = comboBox(
    theme,
    [
      iconDesign(search, 22, theme.color(disabled ? 'text-soft' : 'text'), { instance: true }),
      comboInput(theme, typed[state] ?? '', 'Search tags', disabled),
    ],
    { hover: state === 'hover', focus: state === 'focus', error: state === 'error', disabled },
  );
  const pop =
    state === 'open'
      ? [popList(theme, matches)]
      : state === 'nothing'
        ? [popList(theme, [], nothingNote)]
        : [];
  return comboColumn(theme, 'Combobox', [box, ...pop], comboWidth);
}

const stages: readonly Option[] = [
  { words: 'All', active: true },
  { words: 'Draft' },
  { words: 'Published', chosen: true },
];

/** The filter look: the filter's name and its value in one box, the soft line while it is off (All), the ink one when on. */
function filterCombobox(theme: Theme, chevron: Icon, state: string): FrameNode {
  const value = state === 'on' || state === 'open' ? 'Published' : 'All';
  const box = comboBox(
    theme,
    [
      text('label', 'Stage:', theme.text('ui-body-bold', 'text')),
      frame('input', 'input', [text('value', value, theme.text('ui-body', 'text'))], {
        minW: 4 * 10.5,
        minH: theme.num('control.min-size-small').value,
        layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], { align: 'center' }),
      }),
      iconDesign(chevron, 22, theme.color('text'), { instance: true }),
    ],
    {},
    theme.num('space.1'),
  );
  const look = {
    ...box,
    h: 'auto' as const,
    stroke: line(theme, theme.color(value === 'All' ? 'line' : 'text')),
  };
  return comboColumn(theme, 'Combobox', state === 'open' ? [look, popList(theme, stages)] : [look]);
}

/** Combobox: a search look (empty, filled, hovered, focused, open with the matches, nothing found, wrong, disabled) and a filter look (off, on, open). */
export function comboboxSet(theme: Theme, icons: { search: Icon; chevron: Icon }): ComponentSet {
  const variants = [
    ...states.map((state) => ({
      props: ['search', state],
      design: searchCombobox(theme, icons.search, state),
    })),
    ...filterStates.map((state) => ({
      props: ['filter', state],
      design: filterCombobox(theme, icons.chevron, state),
    })),
  ];
  return {
    key: 'combobox',
    name: 'Combobox',
    properties: ['Look', 'State'],
    variants,
    width: 1200,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

/** An option's HTML, the match in a mark. */
export function optionMarkup(option: Option): string {
  const at = option.match ? option.words.toLowerCase().indexOf(option.match.toLowerCase()) : -1;
  const end = at + (option.match?.length ?? 0);
  const words =
    at < 0
      ? option.words
      : `${option.words.slice(0, at)}<mark>${option.words.slice(at, end)}</mark>${option.words.slice(end)}`;
  return `<div role="option"${option.active ? ' aria-selected="true"' : ''}${option.chosen ? ' data-chosen' : ''}>${words}</div>`;
}

/** The open list, in the flow (it is placed under the field when it opens: 4px under it, as the grid's gap). */
export function popMarkup(options: readonly Option[], note = ''): string {
  return `<div class="pop" style="position: static; animation: none"><div class="options" role="listbox">${options.map(optionMarkup).join('')}</div><p class="note">${note}</p></div>`;
}

/** The style the box takes for a state the page cannot hold (hover, focus). */
export function boxStyle(state: string): string {
  const styles: Record<string, string> = {
    hover: ' style="border-color: var(--feitio-color-accent-strong)"',
    focus: ` style="${focusStyle}"`,
  };
  return styles[state] ?? '';
}

function comboboxMarkup([look = 'search', state = 'empty']: readonly string[]): string {
  if (look === 'filter') {
    const value = state === 'off' ? 'All' : 'Published';
    const chosen = state === 'off' ? '' : ' data-chosen data-value="published"';
    return `<div class="feitio-combobox" data-ref data-look="filter"><span class="box"><label>Stage:</label><input type="text" role="combobox" value="${value}"${chosen}>${iconMarkup('chevron-down')}</span>${state === 'open' ? popMarkup(stages) : ''}</div>`;
  }
  const attrs = [
    typed[state] ? ` value="${typed[state]}"` : '',
    state === 'error' ? ' aria-invalid="true"' : '',
    state === 'disabled' ? ' disabled' : '',
  ].join('');
  const pop =
    state === 'open' ? popMarkup(matches) : state === 'nothing' ? popMarkup([], nothingNote) : '';
  return `<div class="feitio-combobox" data-ref style="width: ${comboWidth}px"><span class="box"${boxStyle(state)}>${iconMarkup('search')}<input type="text" role="combobox" placeholder="Search tags"${attrs}></span>${pop}</div>`;
}

function comboboxSets(kit: Kit) {
  return [
    comboboxSet(kit.theme, { search: kit.icon('search'), chevron: kit.icon('chevron-down') }),
  ];
}

function comboboxReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'combobox' ? comboboxMarkup(props) : undefined;
}

export const comboboxComponent: ComponentDefinition = {
  name: 'Combobox',
  sets: comboboxSets,
  reference: comboboxReference,
};
