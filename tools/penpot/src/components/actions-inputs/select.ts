import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './focus-ring.ts';
import { inputBox } from './input-box.ts';

const options = ['São Paulo (UTC−3)', 'Lisbon (UTC+0)', 'New York (UTC−5)', 'Tokyo (UTC+9)'];
const empty = 'Choose a time zone';

const selectStates = ['empty', 'chosen', 'focus', 'error', 'disabled', 'open'] as const;

/** The box: 22rem at most (352px, its line included), the words, and the chevron at the end. */
function selectBox(theme: Theme, chevron: Icon, state: string): FrameNode {
  const chosen = state !== 'empty' && state !== 'error';
  const ink = chosen && state !== 'disabled' ? 'text' : 'text-soft';
  // Chrome's base-select keeps its words at the top of the box (the chevron is centred by the CSS).
  const words = text('value', chosen ? (options[0] as string) : empty, theme.text('ui-body', ink), {
    h: 'fill',
    alignSelf: 'start',
  });
  // The chevron, at the size the body gives an icon (1.35em), space-3 from the end.
  const icon = iconDesign(chevron, 1.35 * theme.text('ui-body', ink).size, theme.color(ink), {
    instance: true,
  });
  const inset = theme.num('space.3');
  const box = inputBox(theme, state === 'open' ? 'chosen' : state, [words, icon], {
    h: 'fix',
    width: 350,
  });
  return {
    ...box,
    key: 'select',
    name: 'select',
    layout: flex('row', px(0), [px(0), inset, px(0), inset], { align: 'center' }),
  };
}

/** The open list: lifted paper with space-1 around the options, the chosen one bold. */
function picker(theme: Theme): FrameNode {
  const room = theme.num('space.1');
  const block = theme.num('space.2');
  const inline = theme.num('space.3');
  return frame(
    'picker',
    'list',
    options.map((option, i) =>
      frame(
        `option-${i + 1}`,
        option,
        [text('words', option, theme.text(i === 0 ? 'ui-body-bold' : 'ui-body', 'text'))],
        {
          h: 'fill',
          layout: flex('row', px(0), [block, inline, block, inline]),
          radius: corners(theme),
        },
      ),
    ),
    {
      h: 'fill',
      layout: flex('column', px(0), [room, room, room, room]),
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
      shadows: [theme.shadow('lift')],
      margin: [1, 1, 1, 1],
    },
  );
}

function select(theme: Theme, chevron: Icon, state: string): FrameNode {
  const box = { ...selectBox(theme, chevron, state), margin: [1, 1, 1, 1] as const };
  return frame('select', 'Select', state === 'open' ? [box, picker(theme)] : [box], {
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
  });
}

/** The filter look: the filter's name and its value in one box; the soft line on "All", the ink line once on. */
function filter(theme: Theme, chevron: Icon, state: string): FrameNode {
  const on = state !== 'all';
  const style = theme.text('ui-body', 'text');
  const icon = {
    ...iconDesign(chevron, 1.1 * style.size, theme.color('text'), { instance: true }),
    margin: [0, 0, 0, theme.num('space.2').value - theme.num('space.1').value] as const,
  };
  const inset = theme.num('space.3');
  return frame(
    'filter',
    'Select',
    [
      text('label', 'Stage:', theme.text('ui-body-bold', 'text')),
      text('value', on ? 'Review' : 'All', style),
      icon,
    ],
    {
      layout: flex('row', theme.num('space.1'), [px(0), inset, px(0), inset], { align: 'center' }),
      minH: theme.num('control.min-size').value - 2 * theme.num('border.width').value,
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color(on ? 'text' : 'line')),
      radius: corners(theme),
      ...(state === 'focus' ? focusRing(theme) : {}),
    },
  );
}

/** Select: no choice yet, chosen, focused, wrong, disabled, open with its list. */
export function selectSet(theme: Theme, chevron: Icon): ComponentSet {
  const variants = selectStates.map((state) => ({
    props: [state],
    design: select(theme, chevron, state),
  }));
  return { key: 'select', name: 'Select', properties: ['State'], variants, width: 1200 };
}

/** Select, filter look: on "All" (off), on a value, focused. */
export function selectFilterSet(theme: Theme, chevron: Icon): ComponentSet {
  const variants = ['all', 'on', 'focus'].map((state) => ({
    props: [state],
    design: filter(theme, chevron, state),
  }));
  return {
    key: 'select-filter',
    name: 'Select filter',
    properties: ['State'],
    variants,
    width: 760,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function selectMarkup([state = 'empty']: readonly string[]): string | undefined {
  // The open list is the browser's top layer: a still page cannot keep it open.
  if (state === 'open') return undefined;
  const chosen = state !== 'empty' && state !== 'error';
  const attrs = [
    state === 'error' ? ' aria-invalid="true"' : '',
    state === 'disabled' ? ' disabled' : '',
    state === 'focus' ? ` style="${focusStyle}"` : '',
  ].join('');
  const list = [
    `<option value=""${chosen ? '' : ' selected'}>${empty}</option>`,
    ...options.map((o, i) => `<option${chosen && i === 0 ? ' selected' : ''}>${o}</option>`),
  ].join('');
  return `<span class="feitio-select" data-ref style="width: 352px"><select${attrs}>${list}</select>${iconMarkup('chevron-down')}</span>`;
}

function filterMarkup([state = 'all']: readonly string[]): string {
  const on = state !== 'all';
  const style = state === 'focus' ? ` style="${focusStyle}"` : '';
  return `<span class="feitio-select" data-look="filter" data-ref${style}><label for="f">Stage:</label><select id="f"><option value=""${on ? '' : ' selected'}>All</option><option${on ? ' selected' : ''}>Review</option></select>${iconMarkup('chevron-down')}</span>`;
}

function selectSets(kit: Kit) {
  return [
    selectSet(kit.theme, kit.icon('chevron-down')),
    selectFilterSet(kit.theme, kit.icon('chevron-down')),
  ];
}

function selectReference(setKey: string, props: readonly string[]): string | undefined {
  if (setKey === 'select') return selectMarkup(props);
  return setKey === 'select-filter' ? filterMarkup(props) : undefined;
}

export const selectComponent: ComponentDefinition = {
  name: 'Select',
  sets: selectSets,
  reference: selectReference,
};
