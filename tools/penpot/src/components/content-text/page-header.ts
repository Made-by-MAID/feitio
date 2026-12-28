import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { Bound, DesignNode, FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { buttonSet } from '../actions-inputs/button.ts';
import { tagSet } from '../feedback-status/tag.ts';
import { breadcrumbsSet } from '../navigation/breadcrumbs.ts';

/** The header's kinds: just a title, the trail to the list, one link back, an action that cannot run, on a phone. */
export const kinds = ['title', 'trail', 'back', 'reason', 'phone'] as const;
export type Kind = (typeof kinds)[number];

const title = 'Feitio';
const lede = 'The design system: tokens, components and their docs.';
const reason = 'Add a cover image first.';
const facts = [
  { icon: 'calendar', text: 'Since March 2025' },
  { icon: 'person', text: '3 people' },
  { icon: 'clock', text: 'Updated 2 hours ago' },
];

/** Below 36rem (576px) the header stacks: the title, then the status, then the actions in one row. */
export function narrow(width: number): boolean {
  return width <= 576;
}

function noPadding(): [Bound<number>, Bound<number>, Bound<number>, Bound<number>] {
  return [px(0), px(0), px(0), px(0)];
}

function find(set: ComponentSet, ...props: string[]): FrameNode {
  return set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;
}

function relabel(design: FrameNode, key: string, word: string): FrameNode {
  const children = design.children.map((child) =>
    child.kind === 'text' ? ({ ...child, text: word } as TextNode) : child,
  );
  return { ...design, key, children };
}

function wayBack(theme: Theme, icons: ReadonlyMap<string, Icon>, kind: Kind): DesignNode[] {
  if (kind === 'title') return [];
  if (kind === 'back') {
    const ink = theme.color('accent-strong');
    return [
      frame(
        'back',
        'back',
        [
          iconDesign(icons.get('arrow-left') as Icon, 16, ink, { instance: true }),
          text('place', 'Projects', {
            ...theme.text('ui-small', 'accent-strong'),
            underline: true,
          }),
        ],
        {
          layout: flex('row', theme.num('space.1'), [px(0), px(0), px(0), px(0)], {
            align: 'center',
          }),
          minH: theme.num('control.min-size-small').value,
        },
      ),
    ];
  }
  return [
    {
      ...find(
        breadcrumbsSet(theme, icons.get('chevron-right') as Icon, icons.get('arrow-left') as Icon),
        '3',
        'default',
      ),
      key: 'trail',
    },
  ];
}

function factList(theme: Theme, icons: ReadonlyMap<string, Icon>): FrameNode {
  const soft = theme.color('text-soft');
  return frame(
    'facts',
    'facts',
    facts.map((fact, i) =>
      frame(
        `fact-${i + 1}`,
        fact.text,
        [
          iconDesign(icons.get(fact.icon) as Icon, 18.4, soft, { instance: true }),
          text('value', fact.text, theme.text('ui-small', 'text-soft')),
        ],
        {
          layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], {
            align: 'center',
          }),
        },
      ),
    ),
    {
      h: 'fill',
      layout: flex('row', theme.num('space.4'), [px(0), px(0), px(0), px(0)], {
        wrap: true,
        crossGap: theme.num('space.1'),
        align: 'center',
      }),
    },
  );
}

function actions(theme: Theme, check: Icon, kind: Kind, stacked: boolean): FrameNode {
  const buttons = buttonSet(theme, check);
  const blocked = kind === 'reason';
  const row = [
    relabel(find(buttons, 'default', 'medium', 'no', 'default'), 'share', 'Share'),
    relabel(
      find(buttons, 'primary', 'medium', 'no', blocked ? 'disabled' : 'default'),
      'publish',
      'Publish',
    ),
  ];
  const none = noPadding();
  if (!blocked)
    return frame('actions', 'actions', row, {
      ...(stacked ? { h: 'fill' as const } : {}),
      layout: flex('row', theme.num('space.2'), none, {
        align: 'center',
        justify: stacked ? 'start' : 'end',
      }),
    });
  // With a reason the actions take a short measure (16rem): the buttons, and the why under them, at the end.
  return frame(
    'actions',
    'actions',
    [
      frame('buttons', 'buttons', row, {
        h: 'fill',
        layout: flex('row', theme.num('space.2'), none, { align: 'center', justify: 'end' }),
      }),
      frame('reason', 'reason', [text('why', reason, theme.text('ui-small', 'text-soft'))], {
        h: 'fill',
        layout: flex('row', px(0), none, { justify: 'end' }),
      }),
    ],
    { h: 'fix', width: 256, layout: flex('column', theme.num('space.2'), none) },
  );
}

/** A PageHeader's design at `width` (Page draws one as its header). */
export function pageHeader(
  theme: Theme,
  icons: ReadonlyMap<string, Icon>,
  kind: Kind,
  width: number,
): FrameNode {
  const stacked = narrow(width);
  const none = noPadding();
  const heading = text('title', title, theme.text('h1', 'text'));
  const status = relabel(
    find(tagSet(theme, icons), 'ok', 'medium', 'no', 'default'),
    'status',
    'Active',
  );
  const ledeText = text('lede', lede, theme.text('ui-small', 'text-soft'), { h: 'fill' });
  // The lede takes a whole line (flex-basis 100%) capped at the reading measure: with no actions beside
  // it and room for the title, the status and 46rem (this title and tag: from about 950px), the browser
  // keeps it on the title's line.
  const reading = theme.num('measure.reading').value;
  const ledeBeside = kind === 'title' && width >= 950;
  const titleRow: DesignNode[] = stacked
    ? [heading, status]
    : [
        frame(
          'title-row',
          'title and status',
          [
            heading,
            status,
            ...(ledeBeside ? [{ ...ledeText, h: 'fix' as const, width: reading }] : []),
          ],
          {
            h: 'fill',
            layout: flex('row', theme.num('space.3'), none, { align: 'center', wrap: true }),
          },
        ),
      ];
  const withFacts = kind !== 'title';
  const what = frame(
    'what',
    'what',
    [
      ...titleRow,
      ...(kind === 'back' || ledeBeside ? [] : [ledeText]),
      ...(withFacts ? [factList(theme, icons)] : []),
    ],
    { h: 'fill', layout: flex('column', theme.num('space.2'), none) },
  );
  const parts =
    kind === 'title' ? [what] : [what, actions(theme, icons.get('check') as Icon, kind, stacked)];
  const head = frame('head', 'head', parts, {
    h: 'fill',
    layout: stacked
      ? flex('column', theme.num('space.3'), none)
      : flex('row', theme.num('space.4'), none, {
          align: kind === 'reason' ? 'start' : 'end',
          justify: 'space-between',
        }),
  });
  return frame('page-header', 'PageHeader', [...wayBack(theme, icons, kind), head], {
    h: 'fix',
    width,
    layout: flex('column', theme.num('space.2'), none),
  });
}

/** PageHeader: the way back (trail or one link), the title with its one status, a line, up to four facts and the actions; a disabled action says why; on a phone it stacks. */
export function pageHeaderSet(theme: Theme, icons: ReadonlyMap<string, Icon>): ComponentSet {
  const variants = kinds.map((kind) => ({
    props: [kind],
    design: pageHeader(theme, icons, kind, kind === 'phone' ? 360 : 880),
  }));
  return { key: 'page-header', name: 'PageHeader', properties: ['Kind'], variants, width: 1000 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function wayBackMarkup(kind: Kind): string {
  if (kind === 'title') return '';
  if (kind === 'back')
    return `<a class="back" href="#">${iconMarkup('arrow-left')}<span>Projects</span></a>`;
  const sep = `<span class="sep" aria-hidden="true">${iconMarkup('chevron-right')}</span>`;
  return `<nav class="feitio-breadcrumbs" aria-label="You are here"><ol><li><a href="#">Home</a></li><li>${sep}<a href="#">Projects</a></li><li>${sep}<span aria-current="page">${title}</span></li></ol></nav>`;
}

function actionsMarkup(kind: Kind): string {
  if (kind === 'title') return '';
  const blocked = kind === 'reason';
  const publish = `<button class="feitio-button" data-variant="primary"${blocked ? ' disabled aria-describedby="why"' : ''}>Publish</button>`;
  const why = blocked ? `<p class="reason" id="why">${reason}</p>` : '';
  return `<div class="actions"><button class="feitio-button">Share</button>${publish}${why}</div>`;
}

/** A PageHeader's HTML (Page writes one in its own), its title at `level`. */
export function pageHeaderMarkup(kind: Kind, level = 1, attrs = ''): string {
  const tag = `<span class="feitio-tag" data-status="ok">${iconMarkup('check')}Active</span>`;
  const factsHtml =
    kind === 'title'
      ? ''
      : `<ul class="facts">${facts.map((f) => `<li>${iconMarkup(f.icon)}<span>${f.text}</span></li>`).join('')}</ul>`;
  const ledeHtml = kind === 'back' ? '' : `<p class="lede">${lede}</p>`;
  return `<header class="feitio-page-header"${attrs}>${wayBackMarkup(kind)}<div class="head"><div class="what"><h${level}>${title}</h${level}>${tag}${ledeHtml}${factsHtml}</div>${actionsMarkup(kind)}</div></header>`;
}

function pageHeaderSets(kit: Kit) {
  return [pageHeaderSet(kit.theme, new Map(kit.icons.map((i) => [i.name, i])))];
}

function pageHeaderReference(setKey: string, props: readonly string[]): string | undefined {
  const kind = (props[0] ?? 'title') as Kind;
  return setKey === 'page-header'
    ? pageHeaderMarkup(kind, 1, ` data-ref style="width: ${kind === 'phone' ? 360 : 880}px"`)
    : undefined;
}

export const pageHeaderComponent: ComponentDefinition = {
  name: 'PageHeader',
  sets: pageHeaderSets,
  reference: pageHeaderReference,
};
