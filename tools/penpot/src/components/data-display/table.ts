import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode, Paint, TextNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { smallButton, statusTag } from './controls.ts';
import { restyled } from './parts.ts';

export type Column = {
  readonly label: string;
  readonly width: number;
  readonly align?: 'end';
  /** A column's own paddings where the CSS changes them (the boxes' and the menus' columns). */
  readonly pad?: { readonly block?: number; readonly end?: number };
};
/** A cell's content: words, or a drawn thing (a Tag, buttons, a checkbox). */
export type Cell = string | readonly DesignNode[];

/** The cell paddings of base.css: comfortable, or compact where data-density says so. */
export function cellPadding(density: string): { block: number; inline: number } {
  return density === 'compact' ? { block: 6.4, inline: 9.6 } : { block: 13.6, inline: 14.4 };
}

/** The table's text: small, in the interface face, a line of 1.35. */
export function cellText(theme: Theme, colour: string, bold = false) {
  return restyled(theme, 'ui-small', colour, {
    lineHeight: 1.35,
    ...(bold ? { weight: theme.num('font-weight.bold').value } : {}),
  });
}

/** The tint a row takes under the pointer: the ink at 4%. */
export function hoverTint(theme: Theme): Paint {
  const ink = theme.color('text').value;
  return { value: { ...ink, opacity: ink.opacity * 0.04 } };
}

function cell(
  theme: Theme,
  key: string,
  column: Column,
  content: Cell,
  density: string,
  head: boolean,
): FrameNode {
  const padding = cellPadding(density);
  const block = column.pad?.block ?? padding.block;
  const inline = padding.inline;
  const end = column.pad?.end ?? inline;
  const children: readonly DesignNode[] =
    content === ''
      ? [] // A header with only hidden words (the actions', the boxes') takes no line.
      : typeof content === 'string'
        ? [text('value', content, cellText(theme, head ? 'text-soft' : 'text', head))]
        : content;
  return frame(key, column.label || 'actions', [...children], {
    h: 'fix',
    width: column.width,
    layout: flex('row', theme.num('space.2'), [px(block), px(end), px(block), px(inline)], {
      align: 'center',
      justify: column.align === 'end' ? 'end' : 'start',
    }),
  });
}

function rule(theme: Theme, key: string, colour: string): FrameNode {
  return frame(key, 'border', [], {
    h: 'fill',
    v: 'fix',
    height: theme.num('border.width').value,
    fill: theme.color(colour),
  });
}

/** The rows of a table: the header over its ink line, each row over a hairline, the numbers on the right. */
export function tableRows(
  theme: Theme,
  columns: readonly Column[],
  rows: readonly (readonly Cell[])[],
  options: { density: string; hover?: number; lastRule?: boolean },
): FrameNode[] {
  const width = columns.reduce((sum, c) => sum + c.width, 0);
  const head = frame(
    'head',
    'header',
    columns.map((c, i) => cell(theme, `th-${i}`, c, c.label, options.density, true)),
    {
      h: 'fix',
      width,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    },
  );
  const body = rows.flatMap((row, r) => {
    const tinted = options.hover === r ? { fill: hoverTint(theme) } : {};
    return [
      frame(
        `row-${r}`,
        `row ${r + 1}`,
        row.map((content, i) =>
          cell(theme, `td-${i}`, columns[i] as Column, content, options.density, false),
        ),
        {
          h: 'fix',
          width,
          layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], { align: 'center' }),
          ...tinted,
        },
      ),
      ...(r < rows.length - 1 || options.lastRule !== false
        ? [rule(theme, `rule-${r}`, 'line')]
        : []),
    ];
  });
  return [head, rule(theme, 'head-rule', 'text'), ...body];
}

const columns: readonly Column[] = [
  { label: 'Name', width: 240 },
  { label: 'Runs', width: 100, align: 'end' },
  { label: 'Status', width: 160 },
  { label: '', width: 140, align: 'end' },
];
const schedules = [
  { name: 'Weekly backup', runs: '48', status: 'ok', word: 'Active' },
  { name: 'Post review', runs: '12', status: 'warn', word: 'Paused' },
  { name: 'Water the plants', runs: '1,204', status: 'error', word: 'Failed' },
] as const;

function caption(theme: Theme): TextNode {
  return text('caption', 'Schedules', theme.text('h3', 'text'), {
    margin: [0, 0, theme.num('space.3').value, 0],
  });
}

function wide(
  theme: Theme,
  icons: ReadonlyMap<string, Icon>,
  density: string,
  hover: boolean,
): FrameNode {
  const rows = schedules.map((s): Cell[] => [
    s.name,
    s.runs,
    [statusTag(theme, icons, s.status, s.word)],
    [smallButton(theme, icons.get('check') as Icon, 'Edit')],
  ]);
  return frame(
    'table',
    'Table',
    [
      caption(theme),
      ...tableRows(theme, columns, rows, { density, ...(hover ? { hover: 1 } : {}) }),
    ],
    { layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

/** Under 40rem each row is a card: its name on top, each cell beside its column's name, the actions below. */
function card(
  theme: Theme,
  icons: ReadonlyMap<string, Icon>,
  item: (typeof schedules)[number],
  index: number,
  inner: number,
): FrameNode {
  const gap = theme.num('space.3').value;
  const labelWidth = Math.max(96, ((inner - gap) * 2) / 5);
  function pair(key: string, label: string, value: DesignNode): FrameNode {
    return frame(
      key,
      label,
      [
        text('label', label, cellText(theme, 'text-soft', true), { h: 'fix', width: labelWidth }),
        value,
      ],
      {
        h: 'fill',
        layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)], {
          align: 'center',
        }),
      },
    );
  }
  const inset = theme.num('space.3');
  return frame(
    `card-${index}`,
    item.name,
    [
      text('title', item.name, restyled(theme, 'ui-body-bold', 'text', { lineHeight: 1.35 })),
      pair('runs', 'Runs', text('value', item.runs, cellText(theme, 'text'))),
      pair('status', 'Status', statusTag(theme, icons, item.status, item.word)),
      frame('actions', 'actions', [smallButton(theme, icons.get('check') as Icon, 'Edit')], {
        h: 'fill',
        layout: flex('row', theme.num('space.2'), [theme.num('space.1'), px(0), px(0), px(0)]),
      }),
    ],
    {
      h: 'fill',
      layout: flex('column', theme.num('space.2'), [inset, inset, inset, inset]),
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
      margin: [1, 1, 1, 1],
    },
  );
}

function cards(theme: Theme, icons: ReadonlyMap<string, Icon>): FrameNode {
  const width = 360;
  const inner = width - 2 - 2 * theme.num('space.3').value;
  return frame(
    'table',
    'Table',
    [
      caption(theme),
      frame(
        'cards',
        'rows',
        schedules.map((s, i) => card(theme, icons, s, i, inner)),
        {
          h: 'fill',
          layout: flex('column', theme.num('space.3'), [px(0), px(0), px(0), px(0)]),
        },
      ),
    ],
    { h: 'fix', width, layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

const variants = [
  ['table', 'comfortable', 'default'],
  ['table', 'comfortable', 'hover'],
  ['table', 'compact', 'default'],
  ['cards', 'comfortable', 'default'],
] as const;

/** Table: hairlines, the header in soft words over the ink line, numbers on the right, a small action at the end; comfortable or compact; a row hovered; cards under 40rem. */
export function tableSet(theme: Theme, icons: ReadonlyMap<string, Icon>): ComponentSet {
  return {
    key: 'table',
    name: 'Table',
    properties: ['Layout', 'Density', 'State'],
    variants: variants.map(([layout, density, state]) => ({
      props: [layout, density, state],
      design:
        layout === 'cards' ? cards(theme, icons) : wide(theme, icons, density, state === 'hover'),
    })),
    width: 1500,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const tagIcons: Record<string, string> = { ok: 'check', warn: 'warn', error: 'close' };

/** A status Tag as Feitio writes it. */
export function tagMarkup(status: string, word: string): string {
  const attr = status === 'info' ? '' : ` data-status="${status}"`;
  return `<span class="feitio-tag"${attr}><svg class="feitio-icon" aria-hidden="true"><use href="#feitio-${tagIcons[status] ?? 'info'}"/></svg>${word}</span>`;
}

const hoverStyle =
  ' style="background: color-mix(in oklch, var(--feitio-color-text) 4%, transparent)"';

function tableMarkup([layout, density, state]: readonly string[]): string {
  const widths = columns.map((c) => `<col style="width: ${c.width}px">`).join('');
  const head = columns
    .map((c) =>
      c.label
        ? `<th scope="col"${c.align ? ' data-align="end"' : ''}>${c.label}</th>`
        : '<th scope="col"><span class="feitio-visually-hidden">Actions</span></th>',
    )
    .join('');
  const rows = schedules
    .map(
      (s, i) =>
        `<tr${state === 'hover' && i === 1 ? hoverStyle : ''}><td class="title">${s.name}</td><td data-align="end" data-label="Runs">${s.runs}</td><td data-label="Status">${tagMarkup(s.status, s.word)}</td><td class="actions"><button class="feitio-button" data-size="small" type="button">Edit</button></td></tr>`,
    )
    .join('');
  const width = layout === 'cards' ? 360 : 640;
  return `<div class="feitio-table-frame" data-ref${density === 'compact' ? ' data-density="compact"' : ''} style="width: ${width}px"><div class="feitio-table-scroll" tabindex="0" role="region"><table class="feitio-table"><caption>Schedules</caption>${layout === 'cards' ? '' : `<colgroup>${widths}</colgroup>`}<thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div></div>`;
}

function tableSets(kit: Kit) {
  return [tableSet(kit.theme, new Map(kit.icons.map((i) => [i.name, i])))];
}

function tableReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'table' ? tableMarkup(props) : undefined;
}

export const tableComponent: ComponentDefinition = {
  name: 'Table',
  sets: tableSets,
  reference: tableReference,
};
