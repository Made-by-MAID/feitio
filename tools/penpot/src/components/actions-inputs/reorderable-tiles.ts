import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup, liftStyle } from '../../modules/render/calculations/markup.ts';
import { lineRoom } from './input-box.ts';
import { handle, type ItemState, itemLook, stacked } from './reorder-row.ts';
import { smallButton } from './small-button.ts';

const tiles = [
  { words: 'Posts', hidden: false },
  { words: 'Calendar', hidden: false },
  { words: 'Notes', hidden: true },
];
const states = ['rest', 'handle-hover', 'held', 'dragging'] as const;
/** A tile is 10rem wide, its line included. */
const tileWidth = 160;

/** A tile: the handle, its name in bold, its hide button; hidden, soft and dashed on no paper. */
function tile(theme: Theme, menu: Icon, index: number, state: ItemState): FrameNode {
  const t = tiles[index] as (typeof tiles)[number];
  const border = theme.num('border.width').value;
  const inset = theme.num('space.3');
  // The tiles' ink line comes later in the CSS than the gap's soft one: a tile's gap is dashed in ink.
  const dashed = state === 'gap' ? 'text' : t.hidden ? 'line' : undefined;
  const look = dashed
    ? { stroke: line(theme, theme.color(dashed), 'dashed'), radius: corners(theme) }
    : itemLook(theme, state, 'text');
  return frame(
    `tile${index + 1}`,
    state === 'gap' ? 'gap' : t.words,
    state === 'gap'
      ? []
      : [
          {
            ...handle(theme, menu, state === 'handle-hover'),
            margin: [0, 0, 0, -theme.num('space.2').value],
          },
          text('name', t.words, theme.text('ui-body-bold', t.hidden ? 'text-soft' : 'text'), {
            h: 'fill',
          }),
          { ...smallButton(theme, t.hidden ? 'Show' : 'Hide', {}, 'toggle'), h: 'fill' as const },
        ],
    {
      h: 'fix',
      width: tileWidth - 2 * border,
      v: state === 'gap' ? 'fix' : 'auto',
      ...(state === 'gap' ? { height: 128 } : {}),
      layout: flex('column', theme.num('space.2'), [theme.num('space.2'), inset, inset, inset]),
      ...look,
    },
  );
}

function stateOf(state: string, index: number): ItemState {
  if (state === 'handle-hover' && index === 0) return 'handle-hover';
  return state === 'held' && index === 0 ? 'held' : 'rest';
}

function tileRow(theme: Theme, menu: Icon, state: string): FrameNode {
  const gap = theme.num('space.3').value;
  if (state === 'dragging') {
    // The first tile in the hand, half way to the second place; the gap waits where it was.
    const step = tileWidth + gap;
    return stacked(
      'tiles',
      'ReorderableTiles',
      [
        { node: { ...tile(theme, menu, 0, 'held'), key: 'lifted' }, x: step / 2, y: 0 },
        { node: tile(theme, menu, 0, 'gap'), y: 0 },
        { node: tile(theme, menu, 1, 'rest'), x: step, y: 0 },
        { node: tile(theme, menu, 2, 'rest'), x: 2 * step, y: 0 },
      ],
      3 * step - gap,
      130,
    );
  }
  return frame(
    'tiles',
    'ReorderableTiles',
    tiles.map((_, i) => ({ ...tile(theme, menu, i, stateOf(state, i)), margin: lineRoom(theme) })),
    {
      layout: flex('row', px(gap - 2 * theme.num('border.width').value), [
        px(0),
        px(0),
        px(0),
        px(0),
      ]),
    },
  );
}

/** ReorderableTiles: at rest (one hidden, dashed), a handle hovered, a tile held, and dragged over the gap where it lands. */
export function reorderableTilesSet(theme: Theme, menu: Icon): ComponentSet {
  const variants = states.map((state) => ({ props: [state], design: tileRow(theme, menu, state) }));
  return {
    key: 'reorderable-tiles',
    name: 'ReorderableTiles',
    properties: ['State'],
    variants,
    width: 1200,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function tileMarkup(index: number, attrs: string, handleStyle = ''): string {
  const t = tiles[index] as (typeof tiles)[number];
  return `<li${t.hidden ? ' data-hidden' : ''}${attrs}><button type="button" class="handle"${handleStyle}>${iconMarkup('menu')}</button><span class="name">${t.words}</span><button type="button" class="feitio-button toggle" data-size="small"><span class="word">${t.hidden ? 'Show' : 'Hide'}</span></button></li>`;
}

function tilesMarkup([state = 'rest']: readonly string[]): string {
  const hover =
    ' style="color: var(--feitio-color-text); background: var(--feitio-color-surface-raised)"';
  const rows =
    state === 'dragging'
      ? `<li class="gap" style="inline-size: ${tileWidth}px; block-size: 130px"></li>${tileMarkup(0, ` data-lifted style="inset-inline-start: ${(tileWidth + 16) / 2}px; inset-block-start: 0; inline-size: ${tileWidth}px; rotate: 0deg; ${liftStyle}"`)}${tileMarkup(1, '')}${tileMarkup(2, '')}`
      : tiles
          .map((_, i) =>
            tileMarkup(
              i,
              state === 'held' && i === 0 ? ' data-held style="rotate: 0deg"' : '',
              state === 'handle-hover' && i === 0 ? hover : '',
            ),
          )
          .join('');
  return `<div class="feitio-reorder" data-layout="tiles" data-ref style="width: ${3 * tileWidth + 32}px"><ul>${rows}</ul></div>`;
}

function tilesSets(kit: Kit) {
  return [reorderableTilesSet(kit.theme, kit.icon('menu'))];
}

function tilesReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'reorderable-tiles' ? tilesMarkup(props) : undefined;
}

export const reorderableTilesComponent: ComponentDefinition = {
  name: 'ReorderableTiles',
  sets: tilesSets,
  reference: tilesReference,
};
