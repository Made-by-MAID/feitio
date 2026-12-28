import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

const tabs = [
  { key: 'summary', word: 'Summary', count: undefined },
  { key: 'posts', word: 'Posts', count: '12' },
  { key: 'drafts', word: 'Drafts', count: '3' },
];

function tab(
  theme: Theme,
  key: string,
  word: string,
  count: string | undefined,
  current: boolean,
): FrameNode {
  const radius = theme.num('radius.top-left');
  const bar = frame('bar', 'current', [], {
    h: 'fill',
    v: 'fix',
    height: 3,
    pinBottom: true,
    ...(current ? { fill: theme.color('text') } : {}),
    radius: [
      radius,
      theme.num('radius.bottom-left'),
      theme.num('radius.top-right'),
      theme.num('radius.bottom-right'),
    ],
  });
  return frame(
    key,
    word,
    [
      text('word', word, theme.text('ui-body-bold', current ? 'text' : 'text-soft')),
      ...(count === undefined ? [] : [text('count', count, theme.text('ui-small', 'text-soft'))]),
      bar,
    ],
    {
      layout: flex('row', theme.num('space.2'), [px(0), px(2), px(0), px(2)], { align: 'center' }),
      minH: theme.num('control.min-size').value,
    },
  );
}

function tabList(theme: Theme, counts: boolean): FrameNode {
  // The hairline under the row (an inset shadow in the CSS), last so it is drawn below the tabs.
  const hairline = frame('hairline', 'hairline', [], {
    h: 'fill',
    v: 'fix',
    height: 1,
    pinBottom: true,
    fill: theme.color('line'),
  });
  return frame(
    'tabs',
    'TabList',
    [
      ...tabs.map((t, i) => tab(theme, t.key, t.word, counts ? t.count : undefined, i === 0)),
      hairline,
    ],
    {
      h: 'fix',
      width: 480,
      layout: flex('row', theme.num('space.4'), [
        px(0),
        theme.num('space.1'),
        px(0),
        theme.num('space.1'),
      ]),
    },
  );
}

/** TabList: the parts of one thing side by side, the current one in ink on a thick stroke over the hairline; with counts or not. */
export function tabListSet(theme: Theme): ComponentSet {
  const variants = ['no', 'yes'].map((counts) => ({
    props: [counts],
    design: tabList(theme, counts === 'yes'),
  }));
  return { key: 'tab-list', name: 'TabList', properties: ['Counts'], variants, width: 1080 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function tabListMarkup([counts]: readonly string[]): string {
  const tabs = [
    ['Summary', undefined],
    ['Posts', '12'],
    ['Drafts', '3'],
  ] as const;
  const items = tabs
    .map(([word, count], i) => {
      const badge =
        counts === 'yes' && count
          ? `<span class="count"><span aria-hidden="true">${count}</span></span>`
          : '';
      return `<li><a href="#"${i === 0 ? ' aria-current="page"' : ''}><span class="text">${word}</span>${badge}</a></li>`;
    })
    .join('');
  return `<nav class="feitio-tabs" data-ref style="width: 480px"><ul>${items}</ul></nav>`;
}

function tabListSets(kit: Kit) {
  return [tabListSet(kit.theme)];
}

function tabListReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'tab-list' ? tabListMarkup(props) : undefined;
}

export const tabListComponent: ComponentDefinition = {
  name: 'TabList',
  sets: tabListSets,
  reference: tabListReference,
};
