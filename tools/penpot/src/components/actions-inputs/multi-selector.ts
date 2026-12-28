import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import {
  boxStyle,
  comboBox,
  comboColumn,
  comboInput,
  comboWidth,
  type Option,
  popList,
  popMarkup,
} from './combobox.ts';
import { lineRoom } from './input-box.ts';

const states = [
  'empty',
  'picked',
  'hover',
  'focus',
  'remove-hover',
  'open',
  'full',
  'error',
  'disabled',
] as const;
type State = (typeof states)[number];

const picks = ['Design', 'Code'];
const left: readonly Option[] = [
  { words: 'Decisions', match: 'de', active: true },
  { words: 'Product design', match: 'de' },
];
const fullWords = '2 of 2: remove one to add another.';

/** A pick: a tag on raised paper with the ink line, its words small and bold, its own remove button (1.75rem, the X at 0.9em). */
function pick(
  theme: Theme,
  close: Icon,
  words: string,
  key: string,
  hovered: boolean,
  disabled: boolean,
): FrameNode {
  const button = frame(
    'remove',
    'remove',
    [iconDesign(close, 14.4, theme.color(disabled ? 'text-soft' : 'text'), { instance: true })],
    {
      h: 'fix',
      v: 'fix',
      width: 28,
      height: 28,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: 'center',
      }),
      radius: corners(theme),
      ...(hovered ? { fill: theme.color('surface') } : {}),
    },
  );
  return frame(
    key,
    words,
    [text('words', words, theme.text('ui-small-bold', disabled ? 'text-soft' : 'text')), button],
    {
      layout: flex('row', theme.num('space.1'), [px(0), px(0), px(0), theme.num('space.2')], {
        align: 'center',
      }),
      fill: theme.color('surface-raised'),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
      margin: lineRoom(theme),
    },
  );
}

function picksOf(state: State): string[] {
  return state === 'empty' ? [] : picks;
}

function multiSelector(theme: Theme, close: Icon, state: State): FrameNode {
  const disabled = state === 'disabled';
  const chosen = picksOf(state);
  const tags: DesignNode[] = chosen.length
    ? [
        frame(
          'picks',
          'picks',
          chosen.map((w, i) =>
            pick(theme, close, w, `pick${i + 1}`, state === 'remove-hover' && i === 0, disabled),
          ),
          {
            layout: flex('row', theme.num('space.1'), [px(0), px(0), px(0), px(0)], {
              align: 'center',
            }),
          },
        ),
      ]
    : [];
  const box = comboBox(
    theme,
    [
      ...tags,
      comboInput(theme, state === 'open' ? 'de' : '', chosen.length ? '' : 'Add tags', disabled),
    ],
    { hover: state === 'hover', focus: state === 'focus', error: state === 'error', disabled },
  );
  const below: DesignNode[] =
    state === 'open'
      ? [popList(theme, left)]
      : state === 'full'
        ? [text('limit', fullWords, theme.text('ui-small', 'text-soft'))]
        : [];
  return comboColumn(theme, 'MultiSelector', [box, ...below], comboWidth);
}

/** MultiSelector: empty, with its picks as tags, hovered, focused, a remove button hovered, open (what is left to pick), full (at its limit), wrong, disabled. */
export function multiSelectorSet(theme: Theme, close: Icon): ComponentSet {
  const variants = states.map((state) => ({
    props: [state],
    design: multiSelector(theme, close, state),
  }));
  return {
    key: 'multi-selector',
    name: 'MultiSelector',
    properties: ['State'],
    variants,
    width: 1200,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function multiSelectorMarkup([state = 'picked']: readonly string[]): string {
  const s = state as State;
  const disabled = s === 'disabled' ? ' disabled' : '';
  const items = picksOf(s)
    .map((w, i) => {
      const hover =
        s === 'remove-hover' && i === 0 ? ' style="background: var(--feitio-color-surface)"' : '';
      return `<li><span>${w}</span><button type="button"${disabled}${hover}>${iconMarkup('close')}</button></li>`;
    })
    .join('');
  const attrs = [
    s === 'open' ? ' value="de"' : ' value=""',
    picksOf(s).length ? '' : ' placeholder="Add tags"',
    s === 'error' ? ' aria-invalid="true"' : '',
    disabled,
  ].join('');
  const below = s === 'open' ? popMarkup(left) : '';
  const limit = s === 'full' ? `<span class="limit">${fullWords}</span>` : '';
  return `<div class="feitio-combobox" data-multiple data-ref style="width: ${comboWidth}px"><span class="box"${boxStyle(s)}><ul class="picks">${items}</ul><input type="text" role="combobox"${attrs}></span>${below}${limit}</div>`;
}

function multiSelectorSets(kit: Kit) {
  return [multiSelectorSet(kit.theme, kit.icon('close'))];
}

function multiSelectorReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'multi-selector' ? multiSelectorMarkup(props) : undefined;
}

export const multiSelectorComponent: ComponentDefinition = {
  name: 'MultiSelector',
  sets: multiSelectorSets,
  reference: multiSelectorReference,
};
