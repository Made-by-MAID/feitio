import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';

const icons = { info: 'info', ok: 'check', warn: 'warn', error: 'close' } as const;
const copy = {
  info: ['Draft saved', 'Nobody sees this text until you publish it.'],
  ok: ['Published', 'The post is on the board and on LinkedIn.'],
  warn: ['The image is missing', 'The post goes out without art if you publish now.'],
  error: ['Could not save', 'The connection dropped. Your changes are here: try again.'],
} as const;

function notice(
  theme: Theme,
  all: ReadonlyMap<string, Icon>,
  status: keyof typeof icons,
): FrameNode {
  const tone = status === 'info' ? undefined : status;
  const iconInk = theme.color(tone ?? 'text');
  const [title, body] = copy[status];
  const icon = {
    ...iconDesign(all.get(icons[status]) as Icon, 18.4, iconInk, { instance: true }),
    margin: [1.6, 0, 0, 0] as const,
  };
  // In Feitio's grid the title's row is as tall as the icon (18.4 + 1.6): the text below starts after it.
  const titleStyle = theme.text('tag', 'text');
  const below = Math.max(0, 20 - Math.round(titleStyle.size * titleStyle.lineHeight));
  const words = frame(
    'text',
    'text',
    [
      text('title', title, titleStyle, { h: 'fill', margin: [0, 0, below, 0] }),
      text('body', body, theme.text('tag-medium', 'text'), { h: 'fill' }),
    ],
    {
      h: 'fill',
      layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]),
    },
  );
  const inset = theme.num('space.3');
  return frame('notice', 'Notice', [icon, words], {
    h: 'fix',
    // 400 in the CSS, line included; the line sits outside the board.
    width: 398,
    layout: flex('row', theme.num('space.2'), [inset, inset, inset, inset]),
    fill: theme.color(tone ? `${tone}-surface` : 'surface-top'),
    stroke: line(theme, theme.color(tone ?? 'text-soft')),
    radius: corners(theme),
  });
}

/** Notice: what the person needs to know now, in the status colour (info, ok, warn, error), with icon, title and text. */
export function noticeSet(theme: Theme, all: ReadonlyMap<string, Icon>): ComponentSet {
  const variants = (['info', 'ok', 'warn', 'error'] as const).map((status) => ({
    props: [status],
    design: notice(theme, all, status),
  }));
  return { key: 'notice', name: 'Notice', properties: ['Status'], variants, width: 860 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const statusIcons: Record<string, string> = {
  info: 'info',
  ok: 'check',
  warn: 'warn',
  error: 'close',
};

const notices: Record<string, [string, string]> = {
  info: ['Draft saved', 'Nobody sees this text until you publish it.'],
  ok: ['Published', 'The post is on the board and on LinkedIn.'],
  warn: ['The image is missing', 'The post goes out without art if you publish now.'],
  error: ['Could not save', 'The connection dropped. Your changes are here: try again.'],
};

function noticeMarkup([status = 'info']: readonly string[]): string {
  const [title, body] = notices[status] ?? ['', ''];
  const attr = status === 'info' ? '' : ` data-status="${status}"`;
  return `<div class="feitio-notice" data-ref${attr} style="width: 400px">${iconMarkup(statusIcons[status] ?? 'info')}<strong>${title}</strong><p>${body}</p></div>`;
}

function noticeSets(kit: Kit) {
  return [noticeSet(kit.theme, new Map(kit.icons.map((i) => [i.name, i])))];
}

function noticeReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'notice' ? noticeMarkup(props) : undefined;
}

export const noticeComponent: ComponentDefinition = {
  name: 'Notice',
  sets: noticeSets,
  reference: noticeReference,
};
