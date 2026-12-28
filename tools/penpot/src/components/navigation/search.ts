import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { button, clear, none, restyle, rule } from './parts.ts';

/** 36rem, the line included: the line sits outside the board. */
const width = 574;

const results = [
  ['Table', 'Components'],
  ['Table of contents', 'Development'],
  ['Tokens', 'Development'],
] as const;

/** The dialog's words keep the page's reading line height (1.6); a key's shorthand font resets it. */

/** A result: the name and its area apart, on one line; the active one on the page's paper with an ink line. */
function result(theme: Theme, key: string, name: string, area: string, active: boolean): FrameNode {
  const border = theme.num('border.width').value;
  const block = theme.num('space.2');
  const inline = theme.num('space.3');
  return frame(
    key,
    name,
    [
      text('name', name, theme.text('caption', 'text')),
      // `small` in the result's 1rem: the browser's "smaller", 5/6 of it.
      text('area', area, restyle(theme.text('caption', 'text-soft'), { size: 13.333 })),
    ],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.3'), [block, inline, block, inline], {
        align: 'center',
        justify: 'space-between',
      }),
      margin: [border, border, border, border],
      radius: corners(theme),
      ...(active
        ? { fill: theme.color('surface'), stroke: line(theme, theme.color('text')) }
        : { stroke: line(theme, clear()) }),
    },
  );
}

/** A key, as the search draws it: small, with a hairline round it (in Feitio's face: the site's is monospace). */
function key(theme: Theme, id: string, word: string): FrameNode {
  const radius = px(4);
  return frame(
    id,
    word,
    [text('key', word, restyle(theme.text('ui-small', 'text-soft'), { size: 12.8 }))],
    {
      layout: flex('row', px(0), [px(0), px(3.84), px(0), px(3.84)], { justify: 'center' }),
      minW: 1.4 * 12.8 - 2,
      stroke: line(theme, theme.color('line')),
      radius: [radius, radius, radius, radius],
    },
  );
}

function hint(theme: Theme, id: string, keys: readonly string[], words: string): FrameNode {
  return frame(
    id,
    words,
    [
      ...keys.map((k, i) => key(theme, `key-${i + 1}`, k)),
      text('words', words, restyle(theme.text('caption', 'text-soft'), { size: 13.6 })),
    ],
    { layout: flex('row', px(4), [px(1), px(1), px(1), px(1)], { align: 'center' }) },
  );
}

function body(theme: Theme, state: string): DesignNode[] {
  if (state === 'open') return [];
  if (state === 'nothing-found') {
    const inset = theme.num('space.4');
    return [
      frame(
        'empty',
        'empty',
        [
          text(
            'words',
            'Nothing for “zebr”. Try another word.',
            theme.text('caption', 'text-soft'),
          ),
        ],
        { h: 'fill', layout: flex('row', px(0), [inset, inset, inset, inset]) },
      ),
    ];
  }
  const inset = theme.num('space.2');
  return [
    frame(
      'results',
      'results',
      results.map(([name, area], i) => result(theme, `result-${i + 1}`, name, area, i === 0)),
      {
        h: 'fill',
        layout: flex('column', px(theme.num('space.1').value - 2), [inset, inset, inset, inset]),
      },
    ),
  ];
}

function search(theme: Theme, kit: Kit, state: string): FrameNode {
  const typed = state !== 'open';
  const field = frame(
    'field',
    'field',
    [
      text(
        'value',
        typed ? (state === 'nothing-found' ? 'zebr' : 'Table') : 'Search the docs',
        theme.text('ui-body', typed ? 'text' : 'text-soft'),
      ),
    ],
    { h: 'fill', layout: flex('row', px(0), none(), { align: 'center' }), minH: 40 },
  );
  const head = frame(
    'head',
    'head',
    [
      iconDesign(kit.icon('search'), 19.2, theme.color('text-soft'), { instance: true }),
      field,
      button(theme, { key: 'close', word: 'Close', icon: kit.icon('close') }),
    ],
    {
      h: 'fill',
      layout: flex(
        'row',
        theme.num('space.2'),
        [theme.num('space.2'), theme.num('space.2'), theme.num('space.2'), theme.num('space.4')],
        { align: 'center' },
      ),
    },
  );
  const foot = frame(
    'foot',
    'foot',
    [
      hint(theme, 'open', ['↵'], 'opens'),
      hint(theme, 'choose', ['↑', '↓'], 'choose'),
      hint(theme, 'close', ['Esc'], 'closes'),
    ],
    {
      h: 'fill',
      layout: flex(
        'row',
        px(theme.num('space.4').value - 2),
        [
          px(theme.num('space.2').value - 1),
          theme.num('space.4'),
          px(theme.num('space.2').value - 1),
          theme.num('space.4'),
        ],
        { align: 'center' },
      ),
    },
  );
  return frame(
    'search',
    'Search',
    [
      head,
      rule(theme, 'line', 'head-rule'),
      ...body(theme, state),
      rule(theme, 'line', 'foot-rule'),
      foot,
    ],
    {
      h: 'fix',
      width,
      layout: flex('column', px(0), none()),
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
      shadows: [theme.shadow('lift')],
      clip: true,
    },
  );
}

/**
 * Search: the field in the middle of the screen, a little above the centre, on lifted paper; just opened,
 * typing with the results (the first marked), and nothing found.
 */
export function searchSet(theme: Theme, kit: Kit): ComponentSet {
  const variants = ['open', 'results', 'nothing-found'].map((state) => ({
    props: [state],
    design: search(theme, kit, state),
  }));
  return { key: 'search', name: 'Search', properties: ['State'], variants, width: 1900 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS. The search's look lives
// in the docs site's stylesheet (apps/docs/src/styles/site.css), not in the core: its rules come along.

export const searchStyle = `<style>
.feitio-dialog.search-dialog { padding: 0; max-inline-size: 36rem }
.feitio-dialog.search-dialog .search-head { display: flex; align-items: center; gap: var(--feitio-space-2); padding: var(--feitio-space-2) var(--feitio-space-2) var(--feitio-space-2) var(--feitio-space-4); border-bottom: var(--feitio-border-width) solid var(--feitio-color-line) }
.feitio-dialog.search-dialog .search-head > .feitio-icon { inline-size: 1.2rem; block-size: 1.2rem; flex: none; color: var(--feitio-color-text-soft) }
.feitio-dialog.search-dialog .search-field { flex: 1; min-inline-size: 0; min-block-size: 40px; padding: 0; font: var(--feitio-font-size-body) var(--feitio-font-ui); color: var(--feitio-color-text); background: transparent; border: 0; outline: none }
.feitio-dialog.search-dialog .results { margin: 0; padding: var(--feitio-space-2); list-style: none; display: grid; gap: var(--feitio-space-1) }
.feitio-dialog.search-dialog .results:empty { display: none }
.feitio-dialog.search-dialog .results a { display: flex; align-items: baseline; justify-content: space-between; gap: var(--feitio-space-3); padding: var(--feitio-space-2) var(--feitio-space-3); color: var(--feitio-color-text); text-decoration: none; border: var(--feitio-border-width) solid transparent; border-radius: var(--feitio-radius); font-size: var(--feitio-font-size-small) }
.feitio-dialog.search-dialog .results a[data-active] { background: var(--feitio-color-surface); border-color: var(--feitio-color-text) }
.feitio-dialog.search-dialog .results small { flex: none; color: var(--feitio-color-text-soft) }
.feitio-dialog.search-dialog .empty { margin: 0; padding: var(--feitio-space-4); color: var(--feitio-color-text-soft); font-size: var(--feitio-font-size-small) }
.feitio-dialog.search-dialog .foot { margin: 0; display: flex; flex-wrap: wrap; gap: var(--feitio-space-1) var(--feitio-space-4); padding: var(--feitio-space-2) var(--feitio-space-4); border-top: var(--feitio-border-width) solid var(--feitio-color-line); color: var(--feitio-color-text-soft); font-size: 0.85rem }
.feitio-dialog.search-dialog kbd { display: inline-block; min-inline-size: 1.4em; padding: 0 0.3em; text-align: center; font: 0.8rem ui-monospace, monospace; border: var(--feitio-border-width) solid var(--feitio-color-line); border-radius: 4px }
</style>`;

function searchMarkup([state]: readonly string[]): string {
  const value =
    state === 'results' ? ' value="Table"' : state === 'nothing-found' ? ' value="zebr"' : '';
  const list =
    state === 'results'
      ? results
          .map(
            ([name, area], i) =>
              `<li><a href="#"${i === 0 ? ' data-active' : ''}><span>${name}</span><small>${area}</small></a></li>`,
          )
          .join('')
      : '';
  const empty =
    state === 'nothing-found' ? '<p class="empty">Nothing for “zebr”. Try another word.</p>' : '';
  return `${searchStyle}<dialog open class="feitio-dialog search-dialog" data-ref style="position: static; margin: 0; inline-size: 576px; opacity: 1; translate: none"><form method="dialog"><div class="search-head">${iconMarkup('search')}<input class="search-field" type="search" placeholder="Search the docs"${value}><button type="submit" class="feitio-button close" data-size="small">${iconMarkup('close')}Close</button></div><ul class="results">${list}</ul>${empty}<p class="foot"><span><kbd>↵</kbd> opens</span><span><kbd>↑</kbd><kbd>↓</kbd> choose</span><span><kbd>Esc</kbd> closes</span></p></form></dialog>`;
}

function searchSets(kit: Kit) {
  return [searchSet(kit.theme, kit)];
}

function searchReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'search' ? searchMarkup(props) : undefined;
}

export const searchComponent: ComponentDefinition = {
  name: 'Search',
  sets: searchSets,
  reference: searchReference,
};
