import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { Bound, DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { smallButton } from './controls.ts';
import { inherited, lineRoom, restyled, round, wideLine } from './parts.ts';

type Card = { readonly title: string; readonly detail: string; readonly fixed?: boolean };
type Column = {
  readonly id: string;
  readonly title: string;
  /** The tab's width: Feitio's tab hugs its words; here it is set, and the reference sets it too. */
  readonly tab: number;
  readonly cards: readonly Card[];
  readonly empty?: string;
  readonly add?: boolean;
};

const columns: readonly Column[] = [
  {
    id: 'ideas',
    title: 'Ideas',
    tab: 96,
    cards: [
      { title: 'Hand-drawn icons', detail: 'Due Jan 4' },
      { title: 'Night theme', detail: 'From Ana' },
    ],
  },
  {
    id: 'writing',
    title: 'Writing',
    tab: 112,
    cards: [{ title: 'The year in review', detail: '1,200 words' }],
    add: true,
  },
  { id: 'review', title: 'Review', tab: 108, cards: [], empty: 'Nothing to review yet.' },
  {
    id: 'published',
    title: 'Published',
    tab: 132,
    cards: [{ title: 'Pinned versions', detail: 'Dec 20', fixed: true }],
  },
];

type Icons = { check: Icon; down: Icon; plus: Icon };
type Look = { readonly empty: boolean; readonly over: boolean };

/** The folder's sizes, from the CSS: the tab 2.25rem, the column 17rem (11rem empty), at least 26rem tall. */
export const folder = { tab: 36, col: 272, colEmpty: 176, minHeight: 416 } as const;

/** A card's height, its line included: the tape's room, the title and detail lines, the move button (or the fixed word). */
export function cardHeight(fixed: boolean): number {
  const lines = 32 + 4 + 32;
  const end = fixed ? 4 + 4 + 25.6 : 4 + 4 + 32;
  return 24 + lines + end + 16 + 2;
}

function moveButton(theme: Theme, icons: Icons): FrameNode {
  const button = smallButton(theme, icons.check, 'Move');
  return {
    ...button,
    alignSelf: 'end',
    margin: [theme.num('space.1').value + 1, 1, 1, 1],
    children: [
      ...button.children,
      iconDesign(icons.down, 17.6, theme.color('text'), { instance: true }),
    ],
  };
}

/** The card: lifted paper in an ink line, the tape across its top (drawn straight: Penpot's boards here do not turn). */
function card(theme: Theme, icons: Icons, item: Card, index: number, width: number): FrameNode {
  const border = theme.num('border.width').value;
  const end: DesignNode = item.fixed
    ? text('fixed', 'fixed', theme.text('caption', 'text-soft'), {
        alignSelf: 'end',
        margin: [theme.num('space.1').value, 0, 0, 0],
      })
    : moveButton(theme, icons);
  const paper = frame(
    'card',
    item.title,
    [
      text('title', item.title, inherited(theme, 'ui-body-bold', 'text'), { h: 'fill' }),
      text('detail', item.detail, inherited(theme, 'ui-body', 'text'), { h: 'fill' }),
      end,
    ],
    {
      h: 'fix',
      v: 'fix',
      width: width - 2 * border,
      height: cardHeight(item.fixed === true) - 2 * border,
      at: { x: border, y: border },
      layout: flex('column', theme.num('space.1'), [
        theme.num('space.4'),
        theme.num('space.3'),
        theme.num('space.3'),
        theme.num('space.3'),
      ]),
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
      shadows: [theme.shadow('lift')],
    },
  );
  const tape = frame('tape', 'tape', [], {
    h: 'fix',
    v: 'fix',
    width: 56,
    height: theme.num('space.4').value,
    at: { x: (width - 56) / 2, y: -theme.num('space.2').value },
    fill: theme.color('line'),
    opacity: 0.8,
  });
  return frame(`card-${index}`, item.title, [paper, tape], {
    h: 'fix',
    v: 'fix',
    width,
    height: cardHeight(item.fixed === true),
  });
}

function addButton(theme: Theme, icons: Icons): FrameNode {
  const border = theme.num('border.width').value;
  const inset = theme.num('space.2');
  return frame(
    'add',
    'add',
    [
      iconDesign(icons.plus, 21.6, theme.color('text-soft'), { instance: true }),
      text('word', 'Add a card', theme.text('ui-small-bold', 'text-soft')),
    ],
    {
      h: 'fill',
      minH: theme.num('control.min-size').value - 2 * border,
      layout: flex('row', theme.num('space.1'), [inset, inset, inset, inset], {
        align: 'center',
        justify: 'center',
      }),
      stroke: line(theme, theme.color('text-soft'), 'dashed'),
      radius: corners(theme),
      margin: lineRoom(border),
    },
  );
}

/** Where the dragged card would land: a dashed accent box as tall as the card. */
function landing(theme: Theme, width: number): FrameNode {
  return frame('slot', 'landing', [], {
    h: 'fix',
    v: 'fix',
    width: width - 4,
    height: cardHeight(false) - 4,
    stroke: wideLine(theme.color('accent'), 2, 'dashed'),
    radius: corners(theme),
    margin: lineRoom(2),
  });
}

function columnContent(
  theme: Theme,
  icons: Icons,
  column: Column,
  inner: number,
  over: boolean,
): DesignNode[] {
  return [
    ...(column.cards.length === 0 && column.empty
      ? [
          text(
            'empty',
            column.empty,
            restyled(theme, 'body', 'text-soft', {
              size: theme.num('font-size.small').value,
              italic: true,
            }),
          ),
        ]
      : []),
    ...(over ? [landing(theme, inner)] : []),
    ...column.cards.map((c, i) => card(theme, icons, c, i, inner)),
    ...(column.add ? [addButton(theme, icons)] : []),
  ];
}

function head(theme: Theme, column: Column, look: Look): FrameNode {
  const ink = look.empty ? 'text-soft' : 'text';
  return frame(
    'col-head',
    'tab',
    [
      text(
        'title',
        column.title,
        restyled(theme, 'h3', ink, { size: theme.num('font-size.body').value }),
      ),
      text('n', String(column.cards.length), theme.text('caption', 'text-soft')),
    ],
    {
      h: 'fix',
      v: 'fix',
      width: column.tab - 2,
      height: folder.tab - 2,
      at: { x: 1, y: 1 },
      layout: flex(
        'row',
        theme.num('space.2'),
        [px(0), theme.num('space.3'), px(0), theme.num('space.3')],
        {
          align: 'center',
        },
      ),
      fill: theme.color(look.empty ? 'surface' : 'surface-raised'),
      stroke: line(
        theme,
        theme.color(look.over ? 'accent' : look.empty ? 'line' : 'text'),
        look.empty && !look.over ? 'dashed' : 'solid',
      ),
      radius: [theme.num('radius.top-left'), theme.num('radius.top-right'), px(0), px(0)] as [
        Bound<number>,
        Bound<number>,
        Bound<number>,
        Bound<number>,
      ],
    },
  );
}

/** A folder: the body from under the tab to the foot, the tab on top, its paper covering the body's line under it. */
function folderColumn(
  theme: Theme,
  icons: Icons,
  column: Column,
  width: number,
  height: number,
  over: boolean,
): FrameNode {
  const empty = column.cards.length === 0;
  const look = { empty, over };
  const inset = theme.num('space.3').value;
  const inner = width - 2 * inset;
  const body = frame('folder', 'folder', columnContent(theme, icons, column, inner, over), {
    h: 'fix',
    v: 'fix',
    width: width - 2,
    height: height - folder.tab - 1,
    at: { x: 1, y: folder.tab },
    layout: flex('column', theme.num('space.5'), [
      px(theme.num('space.4').value),
      px(inset - 1),
      px(inset - 1),
      px(inset - 1),
    ]),
    ...(empty ? {} : { fill: theme.color('surface-raised') }),
    stroke: line(
      theme,
      theme.color(over ? 'accent' : empty ? 'line' : 'text'),
      empty && !over ? 'dashed' : 'solid',
    ),
    radius: [
      px(0),
      theme.num('radius.top-right'),
      theme.num('radius.bottom-right'),
      theme.num('radius.bottom-left'),
    ] as [Bound<number>, Bound<number>, Bound<number>, Bound<number>],
  });
  const tab = head(theme, column, look);
  const cover = frame('seam', 'seam', [], {
    h: 'fix',
    v: 'fix',
    width: column.tab - 2,
    height: 1,
    at: { x: 1, y: folder.tab - 1 },
    fill: theme.color(empty ? 'surface' : 'surface-raised'),
  });
  return frame(`col-${column.id}`, column.title, [body, tab, cover], {
    h: 'fix',
    v: 'fix',
    width,
    height,
  });
}

function board(theme: Theme, icons: Icons, dragging: boolean): FrameNode {
  const gap = theme.num('space.3').value;
  return frame(
    'kanban',
    'Kanban',
    columns.map((c) =>
      folderColumn(
        theme,
        icons,
        c,
        c.cards.length === 0 && !c.add ? folder.colEmpty : folder.col,
        folder.minHeight,
        dragging && c.id === 'review',
      ),
    ),
    {
      h: 'fix',
      width: 3 * folder.col + folder.colEmpty + 3 * gap,
      layout: flex('row', px(gap), [theme.num('space.2'), px(0), theme.num('space.3'), px(0)]),
    },
  );
}

/** On a phone: a tab per stage with its dot (full when it has cards) and number, then the chosen stage's cards. */
function phone(theme: Theme, icons: Icons): FrameNode {
  const width = 360;
  const tabs = columns.map((c, i) => {
    const current = i === 0;
    const ink = theme.color(current ? 'text' : 'text-soft');
    const dot = frame('dot', 'dot', [], {
      h: 'fix',
      v: 'fix',
      width: 9.6 - 2,
      height: 9.6 - 2,
      ...(c.cards.length > 0 ? { fill: ink } : {}),
      stroke: line(theme, ink),
      radius: round(3.8),
      margin: lineRoom(1),
    });
    return frame(
      `tab-${c.id}`,
      c.title,
      [
        dot,
        text('title', c.title, {
          ...theme.text('ui-small-bold', current ? 'text' : 'text-soft'),
          underline: current,
        }),
        text('n', String(c.cards.length), theme.text('ui-small', current ? 'text' : 'text-soft')),
      ],
      {
        minH: theme.num('control.min-size-small').value,
        layout: flex('row', theme.num('space.1'), [px(0), px(0), px(0), px(0)], {
          align: 'center',
        }),
      },
    );
  });
  const first = columns[0] as Column;
  return frame(
    'kanban',
    'Kanban',
    [
      frame('tabs', 'tabs', tabs, {
        h: 'fill',
        layout: flex('row', theme.num('space.3'), [
          theme.num('space.1'),
          px(0),
          theme.num('space.4'),
          px(0),
        ]),
      }),
      frame('col', first.title, columnContent(theme, icons, first, width, false), {
        h: 'fill',
        layout: flex('column', theme.num('space.5'), [px(0), px(0), px(0), px(0)]),
      }),
    ],
    { h: 'fix', width, layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

/** Kanban: stages as folders of lifted, taped cards; an empty folder dashed and narrow; dragging (the folder that takes it in accent, the landing place); on a phone, tabs and one stage. */
export function kanbanSet(theme: Theme, icons: Icons): ComponentSet {
  const designs: Record<string, FrameNode> = {
    board: board(theme, icons, false),
    dragging: board(theme, icons, true),
    phone: phone(theme, icons),
  };
  return {
    key: 'kanban',
    name: 'Kanban',
    properties: ['State'],
    variants: Object.entries(designs).map(([state, design]) => ({ props: [state], design })),
    width: 2240,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function cardMarkup(c: Card): string {
  const end = c.fixed
    ? '<span class="fixed">fixed</span>'
    : `<button type="button" class="feitio-button move" data-size="small" aria-label="Move: ${c.title}" aria-haspopup="true" aria-expanded="false">Move${iconMarkup('chevron-down')}</button>`;
  return `<article class="feitio-kanban-card" data-id="${c.title}" data-to="writing" aria-label="${c.title}"><strong>${c.title}</strong><span>${c.detail}</span>${end}</article>`;
}

function columnMarkup(c: Column, i: number, dragging: boolean): string {
  const n = c.cards.length;
  const over = dragging && c.id === 'review';
  const attrs = `${i === 0 ? ' data-current=""' : ''}${n ? '' : ' data-empty=""'}${over ? ' data-over=""' : ''}`;
  const empty = c.empty ? `<p class="empty"${n > 0 ? ' hidden' : ''}>${c.empty}</p>` : '';
  const slot = over ? `<div class="slot" style="block-size: ${cardHeight(false)}px"></div>` : '';
  const add = c.add
    ? `<button type="button" class="add" data-field="Title">${iconMarkup('plus')}Add a card</button>`
    : '';
  return `<div class="col" role="group" data-col="${c.id}"${attrs}><div class="col-head" style="inline-size: ${c.tab}px"><h3>${c.title}</h3><span class="n">${n}</span></div>${empty}${slot}${c.cards.map(cardMarkup).join('')}${add}</div>`;
}

function kanbanMarkup([state]: readonly string[]): string {
  const wide = state !== 'phone';
  const tabs = columns
    .map(
      (c, i) =>
        `<button type="button" data-col="${c.id}" aria-pressed="${i === 0}"${c.cards.length ? ' data-has=""' : ''}>${c.title} <span class="n">${c.cards.length}</span></button>`,
    )
    .join('');
  const cols = columns.map((c, i) => columnMarkup(c, i, state === 'dragging')).join('');
  const width = wide ? 3 * folder.col + folder.colEmpty + 48 : 360;
  return `<div class="feitio-kanban" data-ref data-move-label="Move to" style="width: ${width}px"><div class="feitio-kanban-scroll tabs-scroll"><div class="tabs" role="group" aria-label="Posts">${tabs}</div></div><div class="feitio-kanban-scroll"><div class="cols">${cols}</div></div></div>`;
}

function kanbanSets(kit: Kit) {
  return [
    kanbanSet(kit.theme, {
      check: kit.icon('check'),
      down: kit.icon('chevron-down'),
      plus: kit.icon('plus'),
    }),
  ];
}

function kanbanReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'kanban' ? kanbanMarkup(props) : undefined;
}

export const kanbanComponent: ComponentDefinition = {
  name: 'Kanban',
  sets: kanbanSets,
  reference: kanbanReference,
};
