import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { drawnPath } from './drawn-path.ts';
import { focusRing } from './focus-ring.ts';
import { mixPaint } from './mix-paint.ts';

type Status = 'info' | 'ok' | 'warn' | 'error';

const icons = { info: 'info', ok: 'check', warn: 'warn', error: 'close' } as const;
const copy = {
  info: ['Draft saved', 'Nobody sees this text until you publish it.'],
  ok: ['Published', 'The post is on the board and on LinkedIn.'],
  warn: ['The image is missing', 'The post goes out without art if you publish now.'],
  error: ['Could not save', 'The connection dropped. Your changes are here: try again.'],
} as const;

/** The thread around the X of a notice that goes by itself (Notice.astro), on a 24 grid. */
const ringPath =
  'M12 3.2C17.2 3 21 7 20.8 12.2C20.6 17.2 16.8 20.9 11.8 20.8C6.9 20.7 3.1 16.8 3.2 11.8C3.3 7 6.9 3.4 12.6 3.5';

/** The close button, a round of control.min-size-small: the X, and with a time the whole thread around it. */
function closeButton(
  theme: Theme,
  close: Icon,
  status: Status,
  timed: boolean,
  state: string,
): FrameNode {
  const size = theme.num('control.min-size-small').value;
  const half = px(size / 2);
  const icon = theme.text('tag', 'text').size;
  const ring = timed
    ? [
        drawnPath('ring', ringPath, theme.color(status === 'ok' ? 'ok' : 'text-soft'), 1.8, {
          rotate: { degrees: -8, x: 12, y: 12 },
          scale: size / 24,
        }),
      ]
    : [];
  return frame(
    'close',
    'close',
    [
      ...ring,
      {
        ...iconDesign(close, icon, theme.color('text'), { instance: true }),
        at: { x: (size - icon) / 2, y: (size - icon) / 2 },
      },
    ],
    {
      h: 'fix',
      v: 'fix',
      width: size,
      height: size,
      radius: [half, half, half, half],
      ...(state === 'hover' ? { fill: mixPaint(theme.color('text'), 0.08) } : {}),
      ...(state === 'focus' ? focusRing(theme, false, 0) : {}),
    },
  );
}

function notice(
  theme: Theme,
  all: ReadonlyMap<string, Icon>,
  status: Status,
  close: string,
  state: string,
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
  // The tools sit in the corner: the CSS pulls them up and out by space.2 into the padding.
  const pull = -theme.num('space.2').value;
  const tools: DesignNode[] =
    close === 'no'
      ? []
      : [
          {
            ...closeButton(theme, all.get('close') as Icon, status, close === 'timed', state),
            margin: [pull, pull, 0, 0] as const,
          },
        ];
  const inset = theme.num('space.3');
  return frame('notice', 'Notice', [icon, words, ...tools], {
    h: 'fix',
    // 400 in the CSS, line included; the line sits outside the board.
    width: 398,
    layout: flex('row', theme.num('space.2'), [inset, inset, inset, inset]),
    fill: theme.color(tone ? `${tone}-surface` : 'surface-top'),
    stroke: line(theme, theme.color(tone ?? 'text-soft')),
    radius: corners(theme),
  });
}

const statuses: readonly Status[] = ['info', 'ok', 'warn', 'error'];

/** Which notices are drawn: every status without and with the X (at rest, hovered, focused); the timed thread only goes with info and ok. */
function noticeCombinations(): [Status, string, string][] {
  return statuses.flatMap((status): [Status, string, string][] => [
    [status, 'no', 'default'],
    [status, 'yes', 'default'],
    [status, 'yes', 'hover'],
    [status, 'yes', 'focus'],
    ...(status === 'info' || status === 'ok'
      ? [[status, 'timed', 'default'] as [Status, string, string]]
      : []),
  ]);
}

/** Notice: what the person needs to know now, in the status colour (info, ok, warn, error), with icon, title and text; with the X to close it (hovered, focused) or the thread of a notice that goes by itself. */
export function noticeSet(theme: Theme, all: ReadonlyMap<string, Icon>): ComponentSet {
  const variants = noticeCombinations().map(([status, close, state]) => ({
    props: [status, close, state],
    design: notice(theme, all, status, close, state),
  }));
  return {
    key: 'notice',
    name: 'Notice',
    properties: ['Status', 'Close', 'State'],
    variants,
    width: 860,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const closeStyles: Record<string, string> = {
  hover: ' style="background: color-mix(in oklch, var(--feitio-color-text) 8%, transparent)"',
  focus:
    ' style="outline: var(--feitio-focus-width) solid var(--feitio-color-accent); outline-offset: 0"',
};

function toolsMarkup(close: string, state: string): string {
  if (close === 'no') return '';
  const ring =
    close === 'timed'
      ? `<svg class="ring" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="100" d="${ringPath}"/></svg>`
      : '';
  return `<span class="tools"><button type="button" class="close" aria-label="Close the notice"${closeStyles[state] ?? ''}>${ring}${iconMarkup('close')}</button></span>`;
}

function noticeMarkup([
  status = 'info',
  close = 'no',
  state = 'default',
]: readonly string[]): string {
  const known = status as Status;
  const [title, body] = copy[known];
  const attr = status === 'info' ? '' : ` data-status="${status}"`;
  return `<div class="feitio-notice" data-ref${attr} style="width: 400px">${iconMarkup(icons[known])}<strong>${title}</strong><p>${body}</p>${toolsMarkup(close, state)}</div>`;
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
