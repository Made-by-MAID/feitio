import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';

const total = 10;
const positions: Record<string, number> = { first: 1, middle: 5, last: 10 };

/** The pages shown: the first, the current one's neighbours and the last, in order. */
export function pagesAround(current: number, last: number): number[] {
  const around = [current - 1, current, current + 1].filter((p) => p >= 1 && p <= last);
  return [...new Set([1, ...around, last])].sort((a, b) => a - b);
}

/** A 40px target: a link in strong accent, underlined, or the current page in bold ink with its line. */
function target(theme: Theme, key: string, word: string, current: boolean): FrameNode {
  const border = theme.num('border.width').value;
  const inset = theme.num('space.2');
  const style = current
    ? {
        ...theme.text('caption', 'text'),
        weight: theme.num('font-weight.bold').value,
        typography: undefined,
      }
    : { ...theme.text('caption', 'accent-strong'), underline: true };
  return frame(key, current ? 'current' : 'page', [text('word', word, style)], {
    layout: flex('row', px(0), [px(0), inset, px(0), inset], {
      align: 'center',
      justify: 'center',
    }),
    minW: 40 - (current ? 2 * border : 0),
    minH: 40 - (current ? 2 * border : 0),
    radius: corners(theme),
    ...(current
      ? {
          stroke: line(theme, theme.color('text')),
          margin: [border, border, border, border] as const,
        }
      : {}),
  });
}

function step(theme: Theme, chevron: Icon, key: string, word: string, before: boolean): FrameNode {
  const inset = theme.num('space.2');
  const arrow = iconDesign(chevron, 16, theme.color('accent-strong'), { instance: true });
  const label = text('word', word, { ...theme.text('caption', 'accent-strong'), underline: true });
  return frame(key, word, before ? [arrow, label] : [label, arrow], {
    layout: flex('row', theme.num('space.1'), [px(0), inset, px(0), inset], { align: 'center' }),
    minW: 40,
    minH: 40,
    radius: corners(theme),
  });
}

function gap(theme: Theme, key: string): FrameNode {
  const inset = theme.num('space.1');
  return frame(key, 'gap', [text('dots', '…', theme.text('caption', 'text-soft'))], {
    layout: flex('row', px(0), [px(0), inset, px(0), inset]),
  });
}

function links(theme: Theme, icons: { left: Icon; right: Icon }, current: number): FrameNode {
  const pages = pagesAround(current, total);
  const items: DesignNode[] = [];
  if (current > 1) items.push(step(theme, icons.left, 'previous', 'Previous', true));
  pages.forEach((page, i) => {
    if (i > 0 && page - (pages[i - 1] as number) > 1) items.push(gap(theme, `gap-${page}`));
    items.push(target(theme, `page-${page}`, String(page), page === current));
  });
  if (current < total) items.push(step(theme, icons.right, 'next', 'Next', false));
  return frame('pages', 'pages', items, {
    layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
  });
}

function meta(theme: Theme): FrameNode {
  const perPage = frame(
    'per-page',
    'per page',
    [
      text('label', 'Per page', theme.text('caption', 'text-soft')),
      target(theme, 'size-20', '20', true),
      target(theme, 'size-50', '50', false),
      target(theme, 'size-100', '100', false),
    ],
    {
      layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    },
  );
  return frame(
    'meta',
    'meta',
    [text('count', 'Showing 81 to 100 of 192 posts', theme.text('caption', 'text-soft')), perPage],
    {
      layout: flex('row', theme.num('space.5'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    },
  );
}

function pagination(
  theme: Theme,
  icons: { left: Icon; right: Icon },
  current: number,
  withMeta: boolean,
): FrameNode {
  return frame(
    'pagination',
    'Pagination',
    [links(theme, icons, current), ...(withMeta ? [meta(theme)] : [])],
    {
      h: 'fix',
      width: 720,
      layout: flex('column', theme.num('space.3'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** Pagination: Previous and Next (gone at the ends), the pages around the current one, a gap to the last; with the count and page size or not. */
export function paginationSet(theme: Theme, icons: { left: Icon; right: Icon }): ComponentSet {
  const variants = ['first', 'middle', 'last'].flatMap((position) =>
    ['no', 'yes'].map((withMeta) => ({
      props: [position, withMeta],
      design: pagination(theme, icons, positions[position] as number, withMeta === 'yes'),
    })),
  );
  return {
    key: 'pagination',
    name: 'Pagination',
    properties: ['Page', 'Meta'],
    variants,
    width: 1520,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function paginationMarkup([position = 'first', withMeta]: readonly string[]): string {
  const current = positions[position] as number;
  const pages = pagesAround(current, total);
  const items = pages
    .map((p, i) => {
      const gapBefore =
        i > 0 && p - (pages[i - 1] as number) > 1
          ? '<li><span class="gap" aria-hidden="true">…</span></li>'
          : '';
      const page =
        p === current
          ? `<span aria-current="page">${p}</span>`
          : `<a href="#" aria-label="Page ${p}">${p}</a>`;
      return `${gapBefore}<li>${page}</li>`;
    })
    .join('');
  const prev =
    current > 1
      ? `<li><a class="step prev" href="#" rel="prev">${iconMarkup('chevron-right')}Previous</a></li>`
      : '';
  const next =
    current < total
      ? `<li><a class="step" href="#" rel="next">Next${iconMarkup('chevron-right')}</a></li>`
      : '';
  const metaHtml =
    withMeta === 'yes'
      ? '<div class="meta"><p class="count">Showing 81 to 100 of 192 posts</p><div class="per-page" role="group" aria-label="Per page"><span>Per page</span><span aria-current="true">20</span><a href="#">50</a><a href="#">100</a></div></div>'
      : '';
  return `<nav class="feitio-pagination" data-ref aria-label="Pages" style="width: 720px"><ul>${prev}${items}${next}</ul>${metaHtml}</nav>`;
}

function paginationSets(kit: Kit) {
  return [
    paginationSet(kit.theme, { left: kit.icon('chevron-left'), right: kit.icon('chevron-right') }),
  ];
}

function paginationReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'pagination' ? paginationMarkup(props) : undefined;
}

export const paginationComponent: ComponentDefinition = {
  name: 'Pagination',
  sets: paginationSets,
  reference: paginationReference,
};
