import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { Bound, DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { baselineDrop } from './activity-list.ts';
import { smallButton } from './controls.ts';
import { inherited, restyled, round } from './parts.ts';

/** Wide enough that a weekend's name and date stay on one line, as they do in the CSS at this width. */
const width = 1140;
const today = '2026-12-23';
/** A phone: under 40rem the days of the weeks stack. */
const narrowWidth = 360;
const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

type Kind = {
  readonly id: string;
  readonly label: string;
  readonly tone?: 'ok' | 'warn' | 'faded';
};
type Item = {
  readonly date: string;
  readonly time?: string;
  readonly title: string;
  readonly kind: string;
  readonly note?: string;
};
const kinds: readonly Kind[] = [
  { id: 'post', label: 'Post', tone: 'ok' },
  { id: 'story', label: 'Story', tone: 'warn' },
  { id: 'done', label: 'Done', tone: 'faded' },
];
const items: readonly Item[] = [
  { date: '2026-12-15', time: '10:00', title: 'Interview', kind: 'story' },
  { date: '2026-12-21', time: '18:00', title: 'Night theme', kind: 'done' },
  { date: '2026-12-22', time: '09:00', title: 'Icons', kind: 'post', note: 'Pinned' },
  { date: '2026-12-24', time: '09:00', title: 'Year in review', kind: 'post', note: 'Draft ready' },
  { date: '2026-12-31', time: '09:00', title: 'New year', kind: 'story' },
];
/** The slots the page gives: nine o'clock on Tuesdays and Thursdays. */
const slotDays = [2, 4];

/** A day `n` days after another, as ISO dates (UTC, no zone to shift it). */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function weekday(day: string): number {
  return new Date(`${day}T00:00:00Z`).getUTCDay();
}

/** "Dec 20", as Intl writes a day in English. */
export function dayLabel(day: string): string {
  return `${months[Number(day.slice(5, 7)) - 1]} ${Number(day.slice(8))}`;
}

type Row = { readonly time?: string; readonly slot: boolean; readonly items: readonly Item[] };

/** A day's rows: its slots first (holding their items), then the items with no slot, each its own row. */
export function rowsOf(day: string): Row[] {
  const rows: { time?: string; slot: boolean; items: Item[] }[] = slotDays.includes(weekday(day))
    ? [{ time: '09:00', slot: true, items: [] }]
    : [];
  for (const item of items.filter((i) => i.date === day)) {
    const row = rows.find((r) => r.time === item.time);
    if (row) row.items.push(item);
    else rows.push({ ...(item.time ? { time: item.time } : {}), slot: false, items: [item] });
  }
  return rows;
}

function kindOf(id: string): Kind {
  return kinds.find((k) => k.id === id) as Kind;
}

const toneGround: Record<string, string> = { ok: 'ok-surface', warn: 'warn-surface' };

// ------------------------------------------------------------------ toolbar

function segmented(theme: Theme, pressed: number): FrameNode {
  const inner = px(theme.num('radius.top-left').value - 2);
  const inset = theme.num('inset.word');
  return frame(
    'show',
    'SegmentedControl',
    ['Two weeks', 'Month'].map((word, i) =>
      frame(
        `option-${i + 1}`,
        word,
        [text('word', word, theme.text('segmented', i === pressed ? 'surface' : 'text'))],
        {
          layout: flex('row', px(0), [px(0), inset, px(0), inset], { align: 'center' }),
          minH: 28,
          radius: [inner, inner, inner, inner],
          ...(i === pressed ? { fill: theme.color('text') } : {}),
        },
      ),
    ),
    {
      layout: flex('row', px(2), [px(2), px(2), px(2), px(2)], { align: 'center' }),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
      margin: [1, 1, 1, 1],
    },
  );
}

function stepButton(theme: Theme, icons: Icons, word: string, before: boolean): FrameNode {
  const button = smallButton(theme, icons.check, word);
  const arrow = iconDesign(before ? icons.left : icons.right, 17.6, theme.color('text'), {
    instance: true,
  });
  return {
    ...button,
    key: before ? 'earlier' : 'later',
    children: before ? [arrow, ...button.children] : [...button.children, arrow],
  };
}

function legend(theme: Theme): FrameNode {
  const corner = (name: string): Bound<number> => px(theme.num(`radius.${name}`).value / 3);
  return frame(
    'legend',
    'legend',
    kinds.map((k) =>
      frame(
        k.id,
        k.label,
        [
          frame('swatch', 'swatch', [], {
            h: 'fix',
            v: 'fix',
            width: theme.num('size.square').value - 2,
            height: theme.num('size.square').value - 2,
            fill: theme.color(
              k.tone && k.tone !== 'faded' ? (toneGround[k.tone] as string) : 'surface-top',
            ),
            ...(k.tone === 'faded' ? { fill: undefined } : {}),
            stroke: line(theme, theme.color('text'), k.tone === 'faded' ? 'dashed' : 'solid'),
            radius: [
              corner('top-left'),
              corner('top-right'),
              corner('bottom-right'),
              corner('bottom-left'),
            ],
            margin: [1, 1, 1, 1],
          }),
          text('label', k.label, theme.text('caption', 'text-soft')),
        ],
        {
          layout: flex('row', theme.num('space.1'), [px(0), px(0), px(0), px(0)], {
            align: 'center',
          }),
        },
      ),
    ),
    { h: 'fill', layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)]) },
  );
}

function tools(theme: Theme, icons: Icons, month: boolean, narrow: boolean): FrameNode {
  const range = text(
    'range',
    month ? 'December 2026' : 'Dec 20 – Jan 2',
    inherited(theme, 'ui-body-bold', 'text'),
  );
  const nav = frame(
    'nav',
    'nav',
    [
      stepButton(theme, icons, 'Earlier', true),
      frame('range', 'range', [range], {
        // Under 40rem the range is as wide as its words.
        minW: narrow ? 0 : 176,
        layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], { justify: 'center' }),
      }),
      stepButton(theme, icons, 'Later', false),
    ],
    {
      layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    },
  );
  // Narrow, the switch and the nav do not fit on one line: the nav wraps under the switch.
  const top = frame('bar', 'bar', [segmented(theme, month ? 1 : 0), nav], {
    h: 'fill',
    layout: narrow
      ? flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)])
      : flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)], {
          align: 'center',
          justify: 'space-between',
        }),
  });
  return frame('tools', 'tools', [top, legend(theme)], {
    h: 'fill',
    layout: flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)]),
  });
}

// ------------------------------------------------------------------ the weeks

type Icons = { check: Icon; left: Icon; right: Icon; all: ReadonlyMap<string, Icon> };

function kindTag(theme: Theme, icons: Icons, kind: Kind): FrameNode {
  // The plain Tag, its ground the kind's.
  const tag = {
    kind: 'frame' as const,
    key: 'tag',
    name: 'Tag',
    h: 'auto' as const,
    v: 'auto' as const,
    layout: flex(
      'row',
      theme.num('space.1'),
      [
        px(theme.num('space.1').value / 2),
        theme.num('inset.word'),
        px(theme.num('space.1').value / 2),
        theme.num('inset.word'),
      ],
      { align: 'center' },
    ),
    fill: theme.color(
      kind.tone && kind.tone !== 'faded' ? (toneGround[kind.tone] as string) : 'surface-raised',
    ),
    stroke: line(
      theme,
      theme.color(
        kind.tone && kind.tone !== 'faded' ? (toneGround[kind.tone] as string) : 'surface-raised',
      ),
    ),
    radius: corners(theme),
    margin: [1, 1, 1, 1] as const,
    children: [text('label', kind.label, theme.text('tag-medium', 'text'))],
  };
  void icons;
  return tag;
}

function itemPaper(theme: Theme, icons: Icons, item: Item): FrameNode {
  const kind = kindOf(item.kind);
  const faded = kind.tone === 'faded';
  const s1 = theme.num('space.1');
  return frame(
    'item',
    item.title,
    [
      kindTag(theme, icons, kind),
      text(
        'title',
        item.title,
        restyled(theme, 'h3', 'text', {
          size: theme.num('font-size.body').value,
          weight: theme.num('font-weight.heavy').value,
        }),
        { h: 'fill' },
      ),
      ...(item.note
        ? [text('note', item.note, theme.text('caption', 'text-soft'), { h: 'fill' })]
        : []),
    ],
    {
      h: 'fill',
      layout: flex('column', s1, [s1, s1, theme.num('space.2'), s1]),
      ...(faded ? {} : { fill: theme.color('surface-top'), shadows: [theme.shadow('lift')] }),
      stroke: line(theme, theme.color('text'), faded ? 'dashed' : 'solid'),
      radius: corners(theme),
      margin: [1, 1, 1, 1],
    },
  );
}

function row(theme: Theme, icons: Icons, r: Row, index: number): FrameNode {
  const s1 = theme.num('space.1');
  return frame(
    `row-${index}`,
    r.slot ? 'slot' : 'row',
    [
      ...(r.time ? [text('time', r.time, inherited(theme, 'ui-small-bold', 'text-soft'))] : []),
      ...r.items.map((item) => itemPaper(theme, icons, item)),
    ],
    {
      h: 'fill',
      layout: flex(
        'column',
        s1,
        r.slot ? [s1, s1, theme.num('space.2'), s1] : [px(0), px(0), px(0), px(0)],
      ),
      ...(r.slot
        ? {
            stroke: line(theme, theme.color('line'), 'dashed'),
            radius: corners(theme),
            margin: [1, 1, 1, 1] as const,
          }
        : {}),
    },
  );
}

function day(theme: Theme, icons: Icons, date: string, w: number, stacked: boolean): FrameNode {
  const weekend = [0, 6].includes(weekday(date));
  const past = date < today;
  const current = date === today;
  const rows = rowsOf(date);
  const s1 = theme.num('space.1');
  const head = frame(
    'head',
    'head',
    [
      text(
        'name',
        names[weekday(date)] as string,
        restyled(theme, 'ui-body-bold', 'text', {
          weight: theme.num('font-weight.heavy').value,
          lineHeight: 1.6,
        }),
      ),
      text('date', dayLabel(date), theme.text('caption', 'text-soft'), {
        margin: [baselineDrop(20, 16, 1.6), 0, 0, 0],
      }),
    ],
    { h: 'fill', layout: flex('row', s1, [px(0), s1, px(0), s1], { justify: 'space-between' }) },
  );
  const body: DesignNode[] =
    rows.length > 0
      ? [
          frame(
            'rows',
            'rows',
            rows.map((r, i) => row(theme, icons, r, i)),
            {
              h: 'fill',
              layout: flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)]),
            },
          ),
        ]
      : [
          text(
            'empty',
            'No posts',
            restyled(theme, 'ui-small', 'text-soft', { italic: true, lineHeight: 1.6 }),
            {
              margin: [0, s1.value, 0, s1.value],
            },
          ),
        ];
  return frame(date, `${names[weekday(date)]} ${dayLabel(date)}`, [head, ...body], {
    h: 'fix',
    // Side by side the days of a week are as tall as the tallest; stacked, each as tall as its rows.
    v: stacked ? 'auto' : 'fill',
    width: w - 2,
    layout: flex('column', theme.num('space.2'), [
      theme.num('space.2'),
      s1,
      theme.num('space.2'),
      s1,
    ]),
    ...(weekend || past ? {} : { fill: theme.color('surface-raised') }),
    stroke: line(theme, theme.color(current ? 'text' : 'line'), weekend ? 'dashed' : 'solid'),
    radius: corners(theme),
  });
}

/** The columns of a week: the weekend 0.55 of a weekday, gaps of space.2 between. */
export function dayWidths(total: number, gap: number): { weekday: number; weekend: number } {
  const fr = (total - 6 * gap) / 6.1;
  return { weekday: fr, weekend: fr * 0.55 };
}

function weeks(theme: Theme, icons: Icons, narrow: boolean): FrameNode {
  const gap = theme.num('space.2').value;
  const sizes = narrow ? { weekday: narrowWidth, weekend: narrowWidth } : dayWidths(width, gap);
  const start = '2026-12-20';
  return frame(
    'weeks',
    'weeks',
    [0, 1].map((w) =>
      frame(
        `week-${w + 1}`,
        `week ${w + 1}`,
        Array.from({ length: 7 }, (_, i) => {
          const date = addDays(start, w * 7 + i);
          return day(
            theme,
            icons,
            date,
            i === 0 || i === 6 ? sizes.weekend : sizes.weekday,
            narrow,
          );
        }),
        // The lines sit outside the days: the week's padding holds them, the gap is wider by both.
        // Narrow, the days stack.
        {
          h: 'fill',
          layout: flex(narrow ? 'column' : 'row', px(gap + 2), [px(1), px(1), px(1), px(1)]),
        },
      ),
    ),
    {
      h: 'fill',
      layout: flex('column', px(theme.num('space.4').value - 2), [px(0), px(0), px(0), px(0)]),
    },
  );
}

// ------------------------------------------------------------------ the month

function chip(theme: Theme, item: Item): FrameNode {
  const kind = kindOf(item.kind);
  const faded = kind.tone === 'faded';
  const style = restyled(theme, 'tag-medium', faded ? 'text-soft' : 'text', {});
  const corner = (name: string): Bound<number> => px(theme.num(`radius.${name}`).value / 2);
  return frame(
    'chip',
    item.title,
    [
      ...[item.time]
        .filter((time) => time !== undefined)
        .map((time) =>
          text('time', time, { ...style, weight: theme.num('font-weight.heavy').value }),
        ),
      text('title', item.title, style),
    ],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.1'), [
        px(0),
        theme.num('space.1'),
        px(0),
        theme.num('space.1'),
      ]),
      ...(faded
        ? {}
        : { fill: theme.color(kind.tone ? (toneGround[kind.tone] as string) : 'surface-top') }),
      stroke: line(theme, theme.color('text'), faded ? 'dashed' : 'solid'),
      radius: [
        corner('top-left'),
        corner('top-right'),
        corner('bottom-right'),
        corner('bottom-left'),
      ],
      margin: [theme.num('space.1').value + 1, 1, 1, 1],
      clip: true,
    },
  );
}

function monthCell(theme: Theme, date: string, w: number, h: number): FrameNode {
  const weekend = [0, 6].includes(weekday(date));
  const out = date.slice(5, 7) !== '12';
  const current = date === today;
  const s1 = theme.num('space.1');
  const number = frame(
    'number',
    'number',
    [
      text(
        'n',
        String(Number(date.slice(8))),
        restyled(theme, 'ui-small-bold', out ? 'text-soft' : 'text', { lineHeight: 1.6 }),
      ),
    ],
    {
      h: 'fix',
      v: 'fix',
      width: 26,
      height: 26,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: 'center',
      }),
      ...(current ? { stroke: line(theme, theme.color('text')) } : {}),
      radius: round(13),
      margin: [1, 1, 1, 1],
    },
  );
  return frame(
    date,
    dayLabel(date),
    [number, ...items.filter((i) => i.date === date).map((i) => chip(theme, i))],
    {
      h: 'fix',
      v: 'fix',
      width: w,
      height: h,
      layout: flex('column', px(0), [s1, s1, theme.num('space.2'), s1]),
      ...(out
        ? { fill: theme.color('surface') }
        : weekend
          ? { fill: theme.color('surface-raised') }
          : {}),
      clip: true,
    },
  );
}

function rule(theme: Theme, key: string, across: boolean, colour = 'line'): FrameNode {
  const one = theme.num('border.width').value;
  return frame(key, 'border', [], {
    h: across ? 'fill' : 'fix',
    v: across ? 'fix' : 'fill',
    ...(across ? { height: one } : { width: one }),
    fill: theme.color(colour),
  });
}

/** The month's columns: the weekend 0.55 / 6.1 of the table, the weekdays share the rest. */
export function monthWidths(inner: number): { weekday: number; weekend: number } {
  const weekend = (inner * 0.55) / 6.1;
  return { weekend, weekday: (inner - 2 * weekend) / 5 };
}

function month(theme: Theme): FrameNode {
  const inner = width - 2;
  const sizes = monthWidths(inner);
  const widthOf = (i: number) => (i === 0 || i === 6 ? sizes.weekend : sizes.weekday);
  const s2 = theme.num('space.2');
  const header = frame(
    'head',
    'weekdays',
    names.map((n, i) =>
      frame(`th-${i}`, n, [text('name', n, inherited(theme, 'ui-small-bold', 'text-soft'))], {
        h: 'fix',
        width: widthOf(i),
        layout: flex('row', px(0), [s2, s2, s2, s2]),
      }),
    ),
    { h: 'fill', layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]) },
  );
  const start = '2026-11-29';
  const weeksRows = [0, 1, 2, 3, 4].flatMap((w) => {
    const last = w === 4;
    const cells = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(start, w * 7 + i);
      // A cell's line sits on its right and below it: the last column and the last row have none.
      const cellW = widthOf(i) - (i < 6 ? 1 : 0);
      return [
        monthCell(theme, date, cellW, last ? 96 : 95),
        ...(i < 6 ? [rule(theme, `v-${i}`, false)] : []),
      ];
    }).flat();
    return [
      frame(`week-${w + 1}`, `week ${w + 1}`, cells, {
        h: 'fill',
        layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]),
      }),
      ...(last ? [] : [rule(theme, `h-${w}`, true)]),
    ];
  });
  return frame('month', 'month', [header, rule(theme, 'head-rule', true, 'text'), ...weeksRows], {
    h: 'fix',
    width: inner,
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('text')),
    radius: corners(theme),
    clip: true,
    margin: [1, 1, 1, 1],
  });
}

function schedule(theme: Theme, icons: Icons, view: string, narrow: boolean): FrameNode {
  const monthView = view === 'month';
  return frame(
    'schedule',
    'ScheduleCalendar',
    [
      tools(theme, icons, monthView, narrow),
      monthView ? month(theme) : weeks(theme, icons, narrow),
    ],
    {
      h: 'fix',
      width: narrow ? narrowWidth : width,
      layout: flex('column', theme.num('space.4'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** ScheduleCalendar: two weeks of days (weekends narrower, past days off the paper, today in ink, slots dashed, items lifted with their kind) or the month (one line per item, today ringed); on a phone, the days stacked. */
export function scheduleCalendarSet(theme: Theme, icons: Icons): ComponentSet {
  const variants = [
    ['weeks', 'wide'],
    ['month', 'wide'],
    ['weeks', 'narrow'],
  ].map(([view, size]) => ({
    props: [view as string, size as string],
    design: schedule(theme, icons, view as string, size === 'narrow'),
  }));
  return {
    key: 'schedule-calendar',
    name: 'ScheduleCalendar',
    properties: ['View', 'Width'],
    variants,
    width: 2400,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function dayAttrs(date: string, view: string): string {
  const weekend = [0, 6].includes(weekday(date));
  const out = view === 'month' && date.slice(5, 7) !== '12';
  return `${weekend ? ' data-weekend=""' : ''}${date < today ? ' data-past=""' : ''}${out ? ' data-out=""' : ''}${date === today ? ' aria-current="date"' : ''}`;
}

function itemMarkup(item: Item): string {
  const kind = kindOf(item.kind);
  const note = item.note ? `<span class="note">${item.note}</span>` : '';
  return `<div class="item" data-tone="${kind.tone}"><span class="feitio-tag" data-variant="plain">${kind.label}</span><strong>${item.title}</strong>${note}</div>`;
}

function weeksMarkup(): string {
  return [0, 1]
    .map((w) => {
      const days = Array.from({ length: 7 }, (_, i) => {
        const date = addDays('2026-12-20', w * 7 + i);
        const rows = rowsOf(date);
        const body =
          rows.length > 0
            ? `<ul class="rows">${rows
                .map(
                  (r) =>
                    `<li class="row"${r.slot ? ' data-slot=""' : ''}>${r.time ? `<span class="time">${r.time}</span>` : ''}${r.items.map(itemMarkup).join('')}</li>`,
                )
                .join('')}</ul>`
            : '<p class="empty">No posts</p>';
        return `<li class="day"${dayAttrs(date, 'weeks')}><p class="head"><span>${names[i]}</span> <time datetime="${date}">${dayLabel(date)}</time></p>${body}</li>`;
      }).join('');
      return `<ol class="week">${days}</ol>`;
    })
    .join('');
}

function monthMarkup(): string {
  const head = names.map((n) => `<th scope="col">${n}</th>`).join('');
  const rows = [0, 1, 2, 3, 4]
    .map((w) => {
      const cells = Array.from({ length: 7 }, (_, i) => {
        const date = addDays('2026-11-29', w * 7 + i);
        const chips = items
          .filter((item) => item.date === date)
          .map((item) => {
            const kind = kindOf(item.kind);
            return `<span class="chip" data-tone="${kind.tone}">${item.time ? `<span class="time">${item.time}</span>` : ''}<span class="title">${item.title}</span></span>`;
          })
          .join('');
        return `<td${dayAttrs(date, 'month')}><time datetime="${date}"><span aria-hidden="true">${Number(date.slice(8))}</span></time>${chips}</td>`;
      }).join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');
  return `<table class="month"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
}

function scheduleMarkup([view = 'weeks', size]: readonly string[]): string {
  const monthView = view === 'month';
  const legendHtml = kinds
    .map((k) => `<li><span class="swatch" data-tone="${k.tone}"></span>${k.label}</li>`)
    .join('');
  const toolsHtml = `<div class="tools"><div class="feitio-segmented" role="group" aria-label="Show"><button type="button" aria-pressed="${!monthView}">Two weeks</button><button type="button" aria-pressed="${monthView}">Month</button></div><div class="nav"><button type="button" class="feitio-button" data-size="small" data-go="earlier">${iconMarkup('chevron-left')}Earlier</button><strong class="range">${monthView ? 'December 2026' : 'Dec 20 – Jan 2'}</strong><button type="button" class="feitio-button" data-size="small" data-go="later">Later${iconMarkup('chevron-right')}</button></div><ul class="legend">${legendHtml}</ul></div>`;
  return `<div class="feitio-schedule" data-ref role="group" aria-label="Posts" data-view="${view}" style="width: ${size === 'narrow' ? narrowWidth : width}px">${toolsHtml}${monthView ? monthMarkup() : `<div class="weeks">${weeksMarkup()}</div>`}</div>`;
}

function scheduleSets(kit: Kit) {
  return [
    scheduleCalendarSet(kit.theme, {
      check: kit.icon('check'),
      left: kit.icon('chevron-left'),
      right: kit.icon('chevron-right'),
      all: new Map(kit.icons.map((i) => [i.name, i])),
    }),
  ];
}

function scheduleReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'schedule-calendar' ? scheduleMarkup(props) : undefined;
}

export const scheduleCalendarComponent: ComponentDefinition = {
  name: 'ScheduleCalendar',
  sets: scheduleSets,
  reference: scheduleReference,
};
