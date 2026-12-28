import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { insetRing } from './parts.ts';

const tabs = [
  { key: 'summary', word: 'Summary', count: undefined },
  { key: 'posts', word: 'Posts', count: '12' },
  { key: 'drafts', word: 'Drafts', count: '3' },
];

/** The stroke under a tab: thick ink when current, thin in the line's colour on hover, none at rest. */
function barOf(theme: Theme, state: string): Pick<FrameNode, 'height' | 'fill'> {
  if (state === 'current') return { height: 3, fill: theme.color('text') };
  if (state === 'hover') return { height: 2, fill: theme.color('line') };
  return { height: 3 };
}

function tab(
  theme: Theme,
  key: string,
  word: string,
  count: string | undefined,
  state: string,
): FrameNode {
  const radius = theme.num('radius.top-left');
  const inked = state === 'current' || state === 'hover';
  const bar = frame('bar', 'current', [], {
    h: 'fill',
    v: 'fix',
    pinBottom: true,
    ...barOf(theme, state),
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
      text('word', word, theme.text('ui-body-bold', inked ? 'text' : 'text-soft')),
      ...(count === undefined ? [] : [text('count', count, theme.text('ui-small', 'text-soft'))]),
      bar,
    ],
    {
      layout: flex('row', theme.num('space.2'), [px(0), px(2), px(0), px(2)], { align: 'center' }),
      minH: theme.num('control.min-size').value,
      radius: corners(theme),
      ...(state === 'focus' ? insetRing(theme) : {}),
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
      ...tabs.map((t, i) =>
        tab(theme, t.key, t.word, counts ? t.count : undefined, i === 0 ? 'current' : 'rest'),
      ),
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

const tabStates = ['rest', 'hover', 'current', 'focus'];

/** Tab: one tab in each state it has: at rest, hovered (ink, a thin stroke), current (ink, the thick stroke), focused (the ring inside). */
export function tabSet(theme: Theme): ComponentSet {
  const variants = tabStates.flatMap((state) =>
    ['no', 'yes'].map((counts) => ({
      props: [state, counts],
      design: tab(theme, 'tab', 'Posts', counts === 'yes' ? '12' : undefined, state),
    })),
  );
  return { key: 'tab', name: 'Tab', properties: ['State', 'Count'], variants, width: 720 };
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

/** The CSS hover turns on, as a class: a page cannot keep a pointer over a tab. */
const tabHoverStyle =
  '<style>.feitio-tabs a.ref-hover { color: var(--feitio-color-text) } .feitio-tabs a.ref-hover::after { block-size: 2px; background: var(--feitio-color-line) }</style>';

function tabMarkup([state, counts]: readonly string[]): string {
  const attrs = [
    state === 'current' ? ' aria-current="page"' : '',
    state === 'hover' ? ' class="ref-hover"' : '',
    state === 'focus'
      ? ' style="outline: var(--feitio-focus-width) solid var(--feitio-color-accent); outline-offset: calc(var(--feitio-focus-width) * -1)"'
      : '',
  ].join('');
  const badge =
    counts === 'yes' ? '<span class="count"><span aria-hidden="true">12</span></span>' : '';
  return `${tabHoverStyle}<nav class="feitio-tabs" style="display: inline-block; inline-size: auto"><ul style="padding: 0; box-shadow: none"><li><a href="#" data-ref${attrs}><span class="text">Posts</span>${badge}</a></li></ul></nav>`;
}

function tabListSets(kit: Kit) {
  return [tabListSet(kit.theme), tabSet(kit.theme)];
}

function tabListReference(setKey: string, props: readonly string[]): string | undefined {
  if (setKey === 'tab') return tabMarkup(props);
  return setKey === 'tab-list' ? tabListMarkup(props) : undefined;
}

export const tabListComponent: ComponentDefinition = {
  name: 'TabList',
  sets: tabListSets,
  reference: tabListReference,
};
