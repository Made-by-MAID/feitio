import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { insetRing, none, restyle } from './parts.ts';

/** A row of the tree: a folder (open or closed) or a file, at its level, with its state. */
export type Row = {
  readonly id: string;
  readonly name: string;
  readonly level: number;
  readonly folder?: 'open' | 'closed';
  readonly count?: number;
  readonly state?: 'rest' | 'hover' | 'current' | 'focus';
  /** The letters a filter matched, marked. */
  readonly mark?: string;
};

const width = 280;
const arrowSize = 12;

function halfCorners(theme: Theme): FrameNode['radius'] {
  const half = px(theme.num('radius.top-left').value / 2);
  return [half, half, half, half];
}

/** The row's words: the name, with the letters the filter matched on the warn surface. */
function name(theme: Theme, row: Row): DesignNode {
  const style =
    row.state === 'current'
      ? restyle(theme.text('ui-small', 'text'), { weight: 800 })
      : theme.text('ui-small', 'text');
  if (!row.mark || !row.name.includes(row.mark)) return text('name', row.name, style);
  const [before, after] = row.name.split(row.mark) as [string, string];
  const mark = frame('mark', 'mark', [text('letters', row.mark, style)], {
    layout: flex('row', px(0), [px(0), px(1), px(0), px(1)]),
    fill: theme.color('warn-surface'),
    // calc(radius-top-left / 2) on every corner.
    radius: halfCorners(theme),
  });
  return frame(
    'name',
    'name',
    [
      ...(before ? [text('before', before, style)] : []),
      mark,
      ...(after ? [text('after', after, style)] : []),
    ],
    { layout: flex('row', px(0), none(), { align: 'center' }) },
  );
}

function row(theme: Theme, closed: Icon, open: Icon, r: Row): FrameNode {
  const step = theme.num('space.4').value * (r.level - 1);
  const inset = theme.num('space.2').value;
  // A file lines up with the folders' names, past their arrow.
  const start = r.folder ? inset + step : inset * 2 + arrowSize + step;
  const count =
    r.count === undefined
      ? []
      : [
          text(
            'count',
            String(r.count),
            restyle(theme.text('ui-small', 'text-soft'), { size: 13.6 }),
            { margin: [0, 0, 0, inset] },
          ),
        ];
  const arrow = r.folder
    ? [
        iconDesign(r.folder === 'open' ? open : closed, arrowSize, theme.color('text-soft'), {
          instance: true,
        }),
      ]
    : [];
  const raised = r.state === 'hover' || r.state === 'current';
  return frame(
    r.id,
    r.name,
    [...arrow, name(theme, r), ...(count.length ? [spacer(), ...count] : [])],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.2'), [px(0), px(inset), px(0), px(start)], {
        align: 'center',
      }),
      minH: 30,
      radius: corners(theme),
      ...(raised ? { fill: theme.color('surface-raised') } : {}),
      ...(r.state === 'focus' ? insetRing(theme) : {}),
    },
  );
}

/** What pushes the count to the end of the row (`margin-inline-start: auto`). */
function spacer(): FrameNode {
  return frame('push', 'push', [], { h: 'fill', v: 'fix', height: 1 });
}

/** A closed folder's empty word, soft, in line with the names inside it. */
function empty(theme: Theme, words: string, inside: boolean): FrameNode {
  const inset = theme.num('space.2').value;
  const start = inside ? inset * 2 + arrowSize + theme.num('space.4').value : inset;
  return frame('empty', 'empty', [text('words', words, theme.text('ui-small', 'text-soft'))], {
    h: 'fill',
    layout: flex('row', px(0), [theme.num('space.1'), px(inset), theme.num('space.1'), px(start)]),
  });
}

export const memory: readonly Row[] = [
  { id: 'projects', name: 'Projects', level: 1, folder: 'open', count: 3 },
  { id: 'feitio', name: 'Feitio', level: 2, folder: 'closed', count: 12 },
  { id: 'plan', name: 'Plan for January', level: 2, state: 'current' },
  { id: 'ideas', name: 'Ideas', level: 2 },
  { id: 'people', name: 'People', level: 1, folder: 'closed', count: 8 },
  { id: 'inbox', name: 'Inbox', level: 1, folder: 'open', count: 0 },
];

const filtered: readonly Row[] = [
  { id: 'projects', name: 'Projects', level: 1, folder: 'open', count: 1 },
  { id: 'plan', name: 'Plan for January', level: 2, mark: 'Plan' },
];

/** Rows with half a step between them; an open folder's rows start half a step below it. */
function tree(theme: Theme, kit: Kit, form: string): FrameNode {
  const closed = kit.icon('chevron-right');
  const open = kit.icon('chevron-down');
  const rows: DesignNode[] =
    form === 'nothing-found'
      ? [empty(theme, 'Nothing matches “zebra”.', false)]
      : (form === 'filtered' ? filtered : memory).map((r) => row(theme, closed, open, r));
  if (form === 'default') rows.push(empty(theme, 'Nothing here yet.', true));
  return frame('tree', 'Tree', rows, {
    h: 'fix',
    width,
    layout: flex('column', px(theme.num('space.1').value / 2), none()),
  });
}

/** Tree: folders and files, the current item bold on raised paper; filtered with the match marked; nothing found. */
export function treeSet(theme: Theme, kit: Kit): ComponentSet {
  const variants = ['default', 'filtered', 'nothing-found'].map((form) => ({
    props: [form],
    design: tree(theme, kit, form),
  }));
  return { key: 'tree', name: 'Tree', properties: ['Form'], variants, width: 1000 };
}

/** One row in each state: a closed folder, an open one and a file; at rest, hovered, current, focused. */
export function treeRowSet(theme: Theme, kit: Kit): ComponentSet {
  const closed = kit.icon('chevron-right');
  const open = kit.icon('chevron-down');
  const kinds = {
    folder: { id: 'row', name: 'Feitio', level: 1, folder: 'closed', count: 12 },
    'open-folder': { id: 'row', name: 'Projects', level: 1, folder: 'open', count: 3 },
    file: { id: 'row', name: 'Ideas', level: 1 },
  } as const;
  const variants = (['folder', 'open-folder', 'file'] as const).flatMap((kind) =>
    (['rest', 'hover', 'current', 'focus'] as const).map((state) => ({
      props: [kind, state],
      design: frame('row', 'Tree row', [row(theme, closed, open, { ...kinds[kind], state })], {
        h: 'fix',
        width,
        layout: flex('column', px(0), none()),
      }),
    })),
  );
  return {
    key: 'tree-row',
    name: 'Tree row',
    properties: ['Kind', 'State'],
    variants,
    width: 1300,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const insetFocus =
  'outline: var(--feitio-focus-width) solid var(--feitio-color-accent); outline-offset: calc(var(--feitio-focus-width) * -1)';

function rowMarkup(r: Row): string {
  const attrs = [
    ` aria-level="${r.level}"`,
    r.folder ? ` aria-expanded="${r.folder === 'open'}"` : '',
    r.state === 'current' ? ' aria-current="true"' : '',
    r.state === 'hover' ? ' style="background: var(--feitio-color-surface-raised)"' : '',
    r.state === 'focus' ? ` style="${insetFocus}"` : '',
  ].join('');
  const icon = r.folder ? iconMarkup('chevron-right') : '';
  const words = r.mark ? r.name.replace(r.mark, `<mark>${r.mark}</mark>`) : r.name;
  const count =
    r.count === undefined
      ? ''
      : `<span class="count"><span aria-hidden="true">${r.count}</span></span>`;
  return `<div role="treeitem" class="row"${attrs}>${icon}<span class="name">${words}</span>${count}</div>`;
}

/** The rows as Feitio nests them: each folder's rows in a group inside its item. */
function nest(rows: readonly Row[], level: number, emptyWords: string): string {
  let html = '';
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] as Row;
    if (r.level !== level) continue;
    const inside: Row[] = [];
    for (let j = i + 1; j < rows.length && (rows[j] as Row).level > level; j++) {
      inside.push(rows[j] as Row);
    }
    const group =
      r.folder === 'open'
        ? `<ul role="group">${inside.length ? nest(inside, level + 1, emptyWords) : `<li role="none" class="empty">${emptyWords}</li>`}</ul>`
        : '';
    html += `<li role="none">${rowMarkup(r)}${group}</li>`;
  }
  return html;
}

function treeMarkup([form]: readonly string[]): string {
  const body =
    form === 'nothing-found'
      ? '<p class="none">Nothing matches “zebra”.</p>'
      : `<ul role="tree">${nest(form === 'filtered' ? filtered : memory, 1, 'Nothing here yet.')}</ul>`;
  return `<div class="feitio-treeview" data-ref style="width: ${width}px">${body}</div>`;
}

function treeRowMarkup([kind, state]: readonly string[]): string {
  const r: Row =
    kind === 'file'
      ? { id: 'row', name: 'Ideas', level: 1 }
      : kind === 'open-folder'
        ? { id: 'row', name: 'Projects', level: 1, folder: 'open', count: 3 }
        : { id: 'row', name: 'Feitio', level: 1, folder: 'closed', count: 12 };
  const html = rowMarkup({ ...r, state: state as Row['state'] }).replace(
    ' class="row"',
    ' class="row" data-ref',
  );
  return `<div class="feitio-treeview" style="width: ${width}px"><ul role="tree"><li role="none">${html}</li></ul></div>`;
}

function treeSets(kit: Kit) {
  return [treeSet(kit.theme, kit), treeRowSet(kit.theme, kit)];
}

function treeReference(setKey: string, props: readonly string[]): string | undefined {
  if (setKey === 'tree') return treeMarkup(props);
  return setKey === 'tree-row' ? treeRowMarkup(props) : undefined;
}

export const treeComponent: ComponentDefinition = {
  name: 'Tree',
  sets: treeSets,
  reference: treeReference,
};
