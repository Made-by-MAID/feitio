import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { avatarSet } from './avatar.ts';
import { hairline, inherited } from './parts.ts';

const width = 560;
type Event = {
  readonly who: string;
  readonly initials: string;
  readonly variant: 'default' | 'ink' | 'system';
  readonly what: string;
  readonly when: string;
  readonly detail?: string;
};
const events: readonly Event[] = [
  { who: 'MAID', initials: 'M', variant: 'ink', what: 'published the post', when: '3 minutes ago' },
  {
    who: 'Henrique',
    initials: 'HA',
    variant: 'default',
    what: 'approved the art',
    when: 'today 09:12',
    detail: 'The orange is warmer now, as asked.',
  },
  {
    who: 'Backup',
    initials: '·',
    variant: 'system',
    what: 'saved a copy',
    when: 'yesterday 21:14',
  },
];

/**
 * Where the smaller "when" sits in the line: its baseline on the bigger words'. Each line box is its
 * size × 1.6; Alegreya Sans' ascent is 0.9 of the em and its content 1.2.
 */
export function baselineDrop(big: number, small: number, lineHeight: number): number {
  const top = (size: number) => (size * lineHeight - size * 1.2) / 2 + size * 0.9;
  return top(big) - top(small);
}

function avatar(theme: Theme, event: Event): FrameNode {
  const seal = avatarSet(theme).variants.find((v) => v.props.join() === `${event.variant},small`)
    ?.design as FrameNode;
  const border = theme.num('border.width').value;
  return {
    ...seal,
    children: seal.children.map((c) => (c.kind === 'text' ? { ...c, text: event.initials } : c)),
    margin: [border, border, border, border],
  };
}

function details(theme: Theme, chevron: Icon, open: boolean, detail: string): FrameNode {
  const summary = frame(
    'summary',
    'summary',
    [
      iconDesign(chevron, 16, theme.color('accent-strong'), { instance: true }),
      text('word', 'Details', {
        ...inherited(theme, 'ui-small-bold', 'accent-strong'),
        underline: true,
      }),
    ],
    {
      layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
      minH: 40,
    },
  );
  const content = frame(
    'content',
    'content',
    [text('detail', detail, theme.text('caption', 'text'), { h: 'fill' })],
    {
      h: 'fill',
      layout: flex('column', px(0), [
        theme.num('space.2'),
        px(0),
        px(0),
        px(16 + theme.num('space.2').value),
      ]),
    },
  );
  return frame('details', 'Details', [summary, ...(open ? [content] : [])], {
    h: 'fill',
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
  });
}

function event(
  theme: Theme,
  icons: { right: Icon; down: Icon },
  item: Event,
  index: number,
  open: boolean,
): FrameNode {
  const big = theme.num('font-size.body').value;
  const small = theme.num('font-size.small').value;
  const sentence = frame(
    'line',
    'line',
    [
      text('who', item.who, inherited(theme, 'ui-body-bold', 'text')),
      text('what', ` ${item.what} `, inherited(theme, 'ui-body', 'text')),
      text('when', `· ${item.when}`, theme.text('caption', 'text-soft'), {
        margin: [baselineDrop(big, small, 1.6), 0, 0, 0],
      }),
    ],
    { h: 'fill', layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]) },
  );
  const body = frame(
    'event',
    'event',
    [
      sentence,
      ...(item.detail ? [details(theme, open ? icons.down : icons.right, open, item.detail)] : []),
    ],
    { h: 'fill', layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
  );
  const block = theme.num('space.2');
  return frame(`event-${index}`, item.who, [avatar(theme, item), body], {
    h: 'fill',
    layout: flex('row', theme.num('space.3'), [block, px(0), block, px(0)]),
  });
}

function activityList(theme: Theme, icons: { right: Icon; down: Icon }, state: string): FrameNode {
  if (state === 'empty') {
    return frame(
      'activity-empty',
      'ActivityList',
      [text('empty', 'Nothing happened here yet.', theme.text('caption', 'text-soft'))],
      { h: 'fix', width, layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
    );
  }
  const rows = events.flatMap((item, i) => [
    ...(i > 0 ? [hairline(theme, `rule-${i}`)] : []),
    event(theme, icons, item, i, state === 'open'),
  ]);
  return frame('activity', 'ActivityList', rows, {
    h: 'fix',
    width,
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
  });
}

/** ActivityList: a line per event, newest first: the avatar, who in bold, what, when in soft ink; a detail folded in Details (closed or open); or nothing yet. */
export function activityListSet(theme: Theme, icons: { right: Icon; down: Icon }): ComponentSet {
  const variants = ['closed', 'open', 'empty'].map((state) => ({
    props: [state],
    design: activityList(theme, icons, state),
  }));
  return {
    key: 'activity-list',
    name: 'ActivityList',
    properties: ['State'],
    variants,
    width: 1240,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function eventMarkup(item: Event, open: boolean): string {
  const variant = item.variant === 'default' ? '' : ` data-variant="${item.variant}"`;
  const seal = `<span class="feitio-avatar" data-size="small"${variant} aria-hidden="true"><span class="initials">${item.initials}</span></span>`;
  const details = item.detail
    ? `<details class="feitio-details"${open ? ' open' : ''}><summary>${iconMarkup('chevron-right')}Details</summary><div class="content">${item.detail}</div></details>`
    : '';
  return `<li>${seal}<div class="event"><p><strong>${item.who}</strong> ${item.what} <span class="when"><span aria-hidden="true">· </span><time class="feitio-timestamp">${item.when}</time></span></p>${details}</div></li>`;
}

function activityListMarkup([state]: readonly string[]): string {
  if (state === 'empty') {
    return `<p class="feitio-activity-empty" data-ref style="width: ${width}px">Nothing happened here yet.</p>`;
  }
  const items = events.map((e) => eventMarkup(e, state === 'open')).join('');
  return `<ul class="feitio-activity" data-ref aria-label="Post history" style="width: ${width}px">${items}</ul>`;
}

function activityListSets(kit: Kit) {
  return [
    activityListSet(kit.theme, {
      right: kit.icon('chevron-right'),
      down: kit.icon('chevron-down'),
    }),
  ];
}

function activityListReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'activity-list' ? activityListMarkup(props) : undefined;
}

export const activityListComponent: ComponentDefinition = {
  name: 'ActivityList',
  sets: activityListSets,
  reference: activityListReference,
};
