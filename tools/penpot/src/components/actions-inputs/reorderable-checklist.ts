import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup, liftStyle } from '../../modules/render/calculations/markup.ts';
import { choice } from './choice-box.ts';
import { lineRoom } from './input-box.ts';
import { handle, type ItemState, itemLook, stacked } from './reorder-row.ts';

const width = 360;
const items = [
  { words: 'Write the draft', on: true },
  { words: 'Pick the art', on: false },
  { words: 'Publish', on: false },
];
const states = ['rest', 'handle-hover', 'held', 'dragging'] as const;

/** An item: the handle, then its checkbox and words; 4px before the handle, a field's inset after the words. */
function item(theme: Theme, menu: Icon, index: number, state: ItemState): FrameNode {
  const it = items[index] as (typeof items)[number];
  const border = theme.num('border.width').value;
  return frame(
    `item${index + 1}`,
    state === 'gap' ? 'gap' : it.words,
    state === 'gap'
      ? []
      : [
          handle(theme, menu, state === 'handle-hover'),
          choice(theme, it.words, it.on ? 'on' : 'off'),
        ],
    {
      h: 'fix',
      width: width - 2 * border,
      minH: theme.num('control.min-size').value - 2 * border,
      layout: flex(
        'row',
        theme.num('space.2'),
        [px(0), theme.num('space.3'), px(0), theme.num('space.1')],
        {
          align: 'center',
        },
      ),
      ...itemLook(theme, state),
    },
  );
}

function stateOf(state: string, index: number): ItemState {
  if (state === 'handle-hover' && index === 0) return 'handle-hover';
  return state === 'held' && index === 1 ? 'held' : 'rest';
}

function checklist(theme: Theme, menu: Icon, state: string): FrameNode {
  const step = theme.num('control.min-size').value + theme.num('space.2').value;
  if (state === 'dragging') {
    // The first item in the hand, half way down to the second place; the gap waits where it was.
    const lifted = item(theme, menu, 0, 'held');
    return stacked(
      'list',
      'ReorderableChecklist',
      [
        { node: { ...lifted, key: 'lifted' }, y: step / 2 },
        { node: item(theme, menu, 0, 'gap'), y: 0 },
        { node: item(theme, menu, 1, 'rest'), y: step },
        { node: item(theme, menu, 2, 'rest'), y: 2 * step },
      ],
      width,
      3 * step - theme.num('space.2').value,
    );
  }
  return frame(
    'list',
    'ReorderableChecklist',
    items.map((_, i) => ({ ...item(theme, menu, i, stateOf(state, i)), margin: lineRoom(theme) })),
    {
      layout: flex('column', px(theme.num('space.2').value - 2 * theme.num('border.width').value), [
        px(0),
        px(0),
        px(0),
        px(0),
      ]),
    },
  );
}

/** ReorderableChecklist: at rest, a handle hovered, an item held (ink line, lifted), and dragged (floating over the gap where it lands). */
export function reorderableChecklistSet(theme: Theme, menu: Icon): ComponentSet {
  const variants = states.map((state) => ({
    props: [state],
    design: checklist(theme, menu, state),
  }));
  return {
    key: 'reorderable-checklist',
    name: 'ReorderableChecklist',
    properties: ['State'],
    variants,
    width: 1000,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function itemMarkup(index: number, attrs: string, handleStyle = ''): string {
  const it = items[index] as (typeof items)[number];
  return `<li${attrs}><button type="button" class="handle"${handleStyle}>${iconMarkup('menu')}</button><label class="feitio-choice"><input type="checkbox"${it.on ? ' checked' : ''}>${it.words}</label></li>`;
}

function checklistMarkup([state = 'rest']: readonly string[]): string {
  const hover =
    ' style="color: var(--feitio-color-text); background: var(--feitio-color-surface-raised)"';
  const rows =
    state === 'dragging'
      ? `<li class="gap" style="block-size: 44px"></li>${itemMarkup(0, ` data-lifted style="inset-inline-start: 0; inset-block-start: 26px; inline-size: ${width}px; rotate: 0deg; ${liftStyle}"`)}${itemMarkup(1, '')}${itemMarkup(2, '')}`
      : items
          .map((_, i) =>
            itemMarkup(
              i,
              state === 'held' && i === 1 ? ' data-held style="rotate: 0deg"' : '',
              state === 'handle-hover' && i === 0 ? hover : '',
            ),
          )
          .join('');
  return `<div class="feitio-reorder" data-ref style="width: ${width}px"><ul>${rows}</ul></div>`;
}

function checklistSets(kit: Kit) {
  return [reorderableChecklistSet(kit.theme, kit.icon('menu'))];
}

function checklistReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'reorderable-checklist' ? checklistMarkup(props) : undefined;
}

export const reorderableChecklistComponent: ComponentDefinition = {
  name: 'ReorderableChecklist',
  sets: checklistSets,
  reference: checklistReference,
};
