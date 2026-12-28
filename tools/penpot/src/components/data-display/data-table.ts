import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { smallButton, statusTag } from './controls.ts';
import { inherited, lineRoom, round } from './parts.ts';
import { type Cell, type Column, cellPadding, cellText, tableRows, tagMarkup } from './table.ts';

// Wide enough that the table inside its paper (less the line) stays a table: under 40rem it turns into cards.
const width = 720;
const columns: readonly Column[] = [
  // The box sits on the line's middle (vertical-align): the line box grows, and the row is 53.2 tall in Chrome.
  { label: '', width: 32, pad: { end: 0, block: (53.2 - 17.6) / 2 } },
  { label: 'Title', width: 330 },
  { label: 'Status', width: 150 },
  { label: 'Updated', width: 144, align: 'end' },
  { label: '', width: 62, pad: { block: 0 } },
];
const posts = [
  { title: 'Pinned versions', status: 'ok', word: 'Published', updated: 'Dec 20' },
  { title: 'The year in review', status: 'warn', word: 'Scheduled', updated: 'Dec 27' },
  { title: 'Hand-drawn icons', status: 'info', word: 'Draft', updated: 'today 09:12' },
] as const;
const messages: Record<string, { title: string; text: string; next: string }> = {
  empty: { title: 'No posts yet', text: 'The posts you write show up here.', next: 'Write a post' },
  filtered: {
    title: 'No posts match these filters',
    text: 'Try fewer filters.',
    next: 'Clear the filters',
  },
  failed: {
    title: 'Could not load the posts',
    text: 'The connection dropped. Your filters are kept.',
    next: 'Try again',
  },
};

/** Chrome's checkbox at 1.1rem, inked with the white tick when checked (accent-color: the ink). */
function checkbox(theme: Theme, checked: boolean): FrameNode {
  const size = 17.6;
  const white = { value: { hex: '#ffffff', opacity: 1 } };
  const tick = {
    kind: 'path' as const,
    key: 'tick',
    name: 'tick',
    d: 'M0 4.4L3.54 7.94L10.14 0',
    h: 'fix' as const,
    v: 'fix' as const,
    width: 10.14,
    height: 7.94,
    at: { x: 3.73, y: 4.78 },
    stroke: { paint: white, width: px(2.2), style: 'solid' as const, align: 'center' as const },
  };
  return frame('box', 'checkbox', checked ? [tick] : [], {
    h: 'fix',
    v: 'fix',
    width: size,
    height: size,
    fill: checked ? theme.color('text') : white,
    ...(checked
      ? {}
      : {
          stroke: {
            paint: { value: { hex: '#767676', opacity: 1 } },
            width: px(1),
            style: 'solid' as const,
            align: 'inner' as const,
          },
        }),
    radius: round(3),
  });
}

/** A row's menu: the small icon-only button with the three dots, a square of the small control size. */
function moreButton(theme: Theme, more: Icon): FrameNode {
  const border = theme.num('border.width').value;
  const side = theme.num('control.min-size-small').value - 2 * border;
  return frame('more', 'Menu', [iconDesign(more, 17.6, theme.color('text'), { instance: true })], {
    h: 'fix',
    v: 'fix',
    width: side,
    height: side,
    layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
      align: 'center',
      justify: 'center',
    }),
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('text')),
    radius: corners(theme),
    margin: lineRoom(border),
  });
}

/** A skeleton bone: the ink at 9% in the page's paper, 0.8 of the small size tall, as wide as its share. */
function bone(theme: Theme, cellWidth: number, share: number): FrameNode {
  const inner = cellWidth - 2 * cellPadding('comfortable').inline;
  const ink = theme.color('text').value;
  return frame(
    'bone',
    'bone',
    [
      frame('tint', 'tint', [], {
        h: 'fill',
        v: 'fill',
        fill: { value: { ...ink, opacity: ink.opacity * 0.09 } },
        radius: corners(theme),
      }),
    ],
    {
      h: 'fix',
      v: 'fix',
      width: inner * share,
      height: theme.num('font-size.small').value * 0.8,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]),
      fill: theme.color('surface'),
      radius: corners(theme),
    },
  );
}

type Icons = { check: Icon; more: Icon; all: ReadonlyMap<string, Icon> };

function readyRows(theme: Theme, icons: Icons, checked: boolean): Cell[][] {
  return posts.map((p) => [
    [checkbox(theme, checked)],
    [text('link', p.title, { ...cellText(theme, 'accent-strong'), underline: true })],
    [statusTag(theme, icons.all, p.status, p.word)],
    p.updated,
    [moreButton(theme, icons.more)],
  ]);
}

/** Loading: the same columns in skeleton, the boxes' and menus' cells empty, each bone shorter than the last. */
function loadingRows(theme: Theme): Cell[][] {
  const shares = [0, 1, 0.6, 0.8, 0];
  return [0, 1, 2].map(() =>
    columns.map((c, i) =>
      (shares[i] as number) > 0 ? [bone(theme, c.width, shares[i] as number)] : [],
    ),
  );
}

/** Empty, filtered or failed: one cell across the table, what it is and the one button, in the middle. */
function messageRow(theme: Theme, icons: Icons, state: string): FrameNode {
  const message = messages[state] as { title: string; text: string; next: string };
  const what = frame(
    'what',
    'message',
    [
      text('title', message.title, {
        ...inherited(theme, 'ui-body-bold', state === 'failed' ? 'error' : 'text', 1.35),
      }),
      text('text', message.text, cellText(theme, 'text-soft')),
      smallButton(theme, icons.check, message.next, 'medium'),
    ],
    {
      h: 'fill',
      layout: flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)], {
        align: 'center',
      }),
    },
  );
  return frame('message', 'message', [what], {
    h: 'fix',
    width: columns.reduce((sum, c) => sum + c.width, 0),
    layout: flex('column', px(0), [
      theme.num('space.4'),
      theme.num('space.3'),
      theme.num('space.4'),
      theme.num('space.3'),
    ]),
  });
}

function selectionBar(theme: Theme, icons: Icons): FrameNode {
  const paper = theme.color('surface');
  function onInk(word: string, key: string): FrameNode {
    const button = smallButton(theme, icons.check, word);
    return {
      ...button,
      key,
      fill: undefined,
      stroke: line(theme, paper),
      children: button.children.map(
        (c): DesignNode => (c.kind === 'text' ? { ...c, style: { ...c.style, color: paper } } : c),
      ),
    };
  }
  const block = theme.num('space.2');
  const inline = theme.num('space.3');
  return frame(
    'selection',
    'selection',
    [
      text('count', '3 posts selected', inherited(theme, 'ui-body-bold', 'surface')),
      onInk('Delete', 'delete'),
      onInk('Select all 96', 'all'),
      frame('push', 'push', [], { h: 'fill', v: 'fix', height: 1 }),
      onInk('Clear selection', 'clear'),
    ],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.3'), [block, inline, block, inline], {
        align: 'center',
      }),
      fill: theme.color('text'),
      radius: corners(theme),
    },
  );
}

function dataTable(theme: Theme, icons: Icons, state: string): FrameNode {
  const showRows = state === 'ready' || state === 'selecting';
  const head = tableRows(
    theme,
    columns,
    state === 'loading'
      ? loadingRows(theme)
      : showRows
        ? readyRows(theme, icons, state === 'selecting')
        : [],
    { density: 'comfortable', lastRule: false },
  );
  // The header's box checks the page; it is there only when there are rows.
  const [header, ...rest] = head as [FrameNode, ...FrameNode[]];
  const headerCells = header.children.map((c, i) =>
    i === 0 && showRows
      ? { ...(c as FrameNode), children: [checkbox(theme, state === 'selecting')] }
      : c,
  );
  const table = frame(
    'frame',
    'table',
    [
      text('caption', 'Posts', theme.text('h3', 'text'), {
        margin: [0, 0, theme.num('space.3').value, 0],
      }),
      { ...header, children: headerCells },
      ...rest,
      ...(showRows || state === 'loading' ? [] : [messageRow(theme, icons, state)]),
    ],
    {
      h: 'fill',
      layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color('line')),
      radius: corners(theme),
      margin: lineRoom(theme.num('border.width').value),
    },
  );
  return frame(
    'data-table',
    'DataTable',
    [...(state === 'selecting' ? [selectionBar(theme, icons)] : []), table],
    {
      h: 'fix',
      width,
      layout: flex('column', theme.num('space.3'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

const states = ['ready', 'selecting', 'loading', 'empty', 'filtered', 'failed'];

/** DataTable: a Table on paper with a box per row and a menu (···); ready, selecting (the ink bar), loading (skeleton), empty, filtered and failed, in place. */
export function dataTableSet(theme: Theme, icons: Icons): ComponentSet {
  return {
    key: 'data-table',
    name: 'DataTable',
    properties: ['State'],
    variants: states.map((state) => ({ props: [state], design: dataTable(theme, icons, state) })),
    width: 1440,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function menuMarkup(name: string): string {
  return `<span class="feitio-menu"><button type="button" class="feitio-button" data-size="small" data-icon-only="" aria-label="More for ${name}">${iconMarkup('more')}</button></span>`;
}

function bodyMarkup(state: string): string {
  if (state === 'loading') {
    return [0, 1, 2]
      .map(
        () =>
          `<tr class="loading"><td class="select"></td>${['Title', 'Status', 'Updated']
            .map(
              (label, i) =>
                `<td${i === 0 ? ' class="title"' : ` data-label="${label}"`}><div class="feitio-skeleton" data-shape="text" data-size="small" aria-hidden="true"><span class="bone" aria-hidden="true" style="animation: none; background-image: none"></span></div></td>`,
            )
            .join('')}<td class="menu"></td></tr>`,
      )
      .join('');
  }
  const message = messages[state];
  if (message) {
    return `<tr class="message"><td class="state" colspan="5"><div class="what"><strong>${message.title}</strong><p>${message.text}</p><button class="feitio-button" type="button">${message.next}</button></div></td></tr>`;
  }
  const checked = state === 'selecting' ? ' checked' : '';
  return posts
    .map(
      (p) =>
        `<tr><td class="select"><input type="checkbox"${checked} aria-label="Select ${p.title}"></td><td class="title"><a class="feitio-link" href="#">${p.title}</a></td><td data-label="Status">${tagMarkup(p.status, p.word)}</td><td data-align="end" data-label="Updated">${p.updated}</td><td class="menu">${menuMarkup(p.title)}</td></tr>`,
    )
    .join('');
}

function dataTableMarkup([state = 'ready']: readonly string[]): string {
  const rows = state === 'ready' || state === 'selecting';
  const box = rows
    ? `<label><input type="checkbox"${state === 'selecting' ? ' checked' : ''}><span class="feitio-visually-hidden">Select this page</span></label>`
    : '<span class="feitio-visually-hidden">Select this page</span>';
  const widths = columns.map((c) => `<col style="width: ${c.width}px">`).join('');
  const bar =
    state === 'selecting'
      ? '<div class="selection" role="group" aria-label="Selection"><span class="count">3 posts selected</span><button type="button" class="feitio-button" data-size="small">Delete</button><button type="button" class="feitio-button all" data-size="small">Select all 96</button><button type="button" class="feitio-button clear" data-size="small">Clear selection</button></div>'
      : '';
  const attrs = `${state === 'ready' || state === 'selecting' ? '' : ` data-state="${state}"`}${state === 'selecting' ? ' data-selecting' : ''}`;
  return `<div class="feitio-data-table" data-ref${attrs} style="width: ${width}px">${bar}<div class="feitio-table-frame"><div class="feitio-table-scroll" tabindex="0" role="region"><table class="feitio-table"${state === 'loading' ? ' aria-busy="true"' : ''}><caption>Posts</caption><colgroup>${widths}</colgroup><thead><tr><th scope="col" class="select">${box}</th><th scope="col">Title</th><th scope="col">Status</th><th scope="col" data-align="end">Updated</th><th scope="col" class="menu"><span class="feitio-visually-hidden">Actions</span></th></tr></thead><tbody>${bodyMarkup(state)}</tbody></table></div></div></div>`;
}

function dataTableSets(kit: Kit) {
  return [
    dataTableSet(kit.theme, {
      check: kit.icon('check'),
      more: kit.icon('more'),
      all: new Map(kit.icons.map((i) => [i.name, i])),
    }),
  ];
}

function dataTableReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'data-table' ? dataTableMarkup(props) : undefined;
}

export const dataTableComponent: ComponentDefinition = {
  name: 'DataTable',
  sets: dataTableSets,
  reference: dataTableReference,
};
