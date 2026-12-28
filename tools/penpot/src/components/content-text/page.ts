import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { type Kind, pageHeader, pageHeaderMarkup } from './page-header.ts';
import { columnsThatFit, columnWidth, placeholder, placeholderMarkup } from './samples.ts';

const width = 960;
const layouts = ['dashboard', 'sections', 'detail', 'board'] as const;
type Layout = (typeof layouts)[number];

/** The header each layout gets: the top of an app has no way back; a section or a detail has its trail. */
const headers: Record<Layout, Kind> = {
  dashboard: 'title',
  sections: 'trail',
  detail: 'trail',
  board: 'title',
};

/** The summary beside the content on a wide screen (18rem), the content in the rest. */
const aside = 288;

function content(theme: Theme, layout: Layout): DesignNode[] {
  if (layout === 'dashboard') {
    // A Grid of three cards, at its default gap and columns.
    const gap = theme.num('space.4');
    const count = Math.min(3, columnsThatFit(width, theme.num('measure.column').value, gap.value));
    const column = columnWidth(width, count, gap.value);
    return [
      frame(
        'grid',
        'Grid',
        [1, 2, 3].map((n) => placeholder(theme, { key: `card-${n}`, width: column, height: 120 })),
        {
          h: 'fill',
          layout: flex('row', gap, [px(0), px(0), px(0), px(0)], { wrap: true, crossGap: gap }),
        },
      ),
    ];
  }
  if (layout === 'sections')
    return [
      placeholder(theme, { key: 'section-1', height: 160 }),
      placeholder(theme, { key: 'section-2', height: 120 }),
    ];
  if (layout === 'board') return [placeholder(theme, { key: 'board', height: 360 })];
  // detail: on a wide screen (56rem and more) the content, then its summary beside it.
  return [
    frame(
      'detail',
      'detail',
      [
        frame('main', 'main', [placeholder(theme, { key: 'content', height: 320 })], {
          h: 'fill',
          layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
        }),
        frame('aside', 'aside (summary)', [placeholder(theme, { key: 'summary', height: 200 })], {
          h: 'fix',
          width: aside,
          layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
        }),
      ],
      {
        h: 'fill',
        layout: flex('row', theme.num('space.6'), [px(0), px(0), px(0), px(0)]),
      },
    ),
  ];
}

function page(theme: Theme, icons: ReadonlyMap<string, Icon>, layout: Layout): FrameNode {
  return frame(
    'page',
    'Page',
    [{ ...pageHeader(theme, icons, headers[layout], width), h: 'fill' }, ...content(theme, layout)],
    {
      h: 'fix',
      width,
      layout: flex('column', theme.num('space.5'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** Page: a page's header and its content in one of four layouts: dashboard, sections, detail (with its summary beside) and board. */
export function pageSet(theme: Theme, icons: ReadonlyMap<string, Icon>): ComponentSet {
  const variants = layouts.map((layout) => ({
    props: [layout],
    design: page(theme, icons, layout),
  }));
  return { key: 'page', name: 'Page', properties: ['Layout'], variants, width: 2100 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function contentMarkup(layout: Layout): string {
  if (layout === 'dashboard')
    return `<div class="feitio-grid" data-gap="4">${[1, 2, 3].map(() => placeholderMarkup({ key: 'card', height: 120 })).join('')}</div>`;
  if (layout === 'sections')
    return [160, 120].map((height) => placeholderMarkup({ key: 'section', height })).join('');
  if (layout === 'board') return placeholderMarkup({ key: 'board', height: 360 });
  return `<div class="feitio-page-detail"><aside class="aside" aria-label="Summary">${placeholderMarkup({ key: 'summary', height: 200 })}</aside><div class="main">${placeholderMarkup({ key: 'content', height: 320 })}</div></div>`;
}

function pageMarkup([layout = 'sections']: readonly string[]): string {
  const known = layout as Layout;
  return `<main class="feitio-page" data-ref data-layout="${known}" style="width: ${width}px">${pageHeaderMarkup(headers[known])}${contentMarkup(known)}</main>`;
}

function pageSets(kit: Kit) {
  return [pageSet(kit.theme, new Map(kit.icons.map((i) => [i.name, i])))];
}

function pageReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'page' ? pageMarkup(props) : undefined;
}

export const pageComponent: ComponentDefinition = {
  name: 'Page',
  sets: pageSets,
  reference: pageReference,
};
