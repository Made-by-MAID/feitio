import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode, Paint } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './focus-ring.ts';
import { mixPaint } from './mix-paint.ts';

type Status = 'info' | 'ok' | 'warn' | 'error';

const statusIcons = { info: 'info', ok: 'check', warn: 'warn', error: 'close' } as const;
const copy: Record<Status, readonly [string, string, string]> = {
  info: ['Drafts are ready', 'Three posts wait for your review.', 'Open the drafts'],
  ok: ['Post published', 'It went out on LinkedIn at 9:00.', 'See the post'],
  warn: ['The image is late', 'The art is still being made.', 'See the queue'],
  error: ['Sync failed', 'The board did not answer.', 'See the log'],
};

/** The X in a small square of Feitio's line; its ground softens under the pointer, the ring when focused. */
function closeButton(theme: Theme, close: Icon, ground: Paint, state: string): FrameNode {
  const border = theme.num('border.width').value;
  const size = theme.num('control.min-size-small').value - 2 * border;
  const icon = theme.num('font-size.small').value;
  return frame(
    'close',
    'close',
    [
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
      // Its line sits outside the board: the margin keeps the room the CSS box takes, line included.
      margin: [border, border, border, border],
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
      // Focused, the button keeps the toast's ground under the ring (Penpot draws a shadow under it).
      ...(state === 'hover' ? { fill: mixPaint(theme.color('text'), 0.08) } : {}),
      ...(state === 'focus' ? { fill: ground, ...focusRing(theme, true) } : {}),
    },
  );
}

function toast(
  theme: Theme,
  icons: ReadonlyMap<string, Icon>,
  status: Status,
  content: string,
  state: string,
): FrameNode {
  const [title, detail, link] = copy[status];
  const body = theme.num('font-size.body').value;
  const small = theme.num('font-size.small').value;
  const ground = theme.color(status === 'info' ? 'surface-top' : `${status}-surface`);
  const words: DesignNode[] = [
    text(
      'title',
      title,
      { ...theme.text('tag', 'text'), size: body, weight: 800, typography: undefined },
      { h: 'fill' },
    ),
    ...(content === 'full'
      ? [
          text('detail', detail, theme.text('tag-medium', 'text'), { h: 'fill' }),
          text('link', link, {
            ...theme.text('tag-medium', 'accent-strong'),
            size: body,
            underline: true,
            typography: undefined,
          }),
        ]
      : []),
  ];
  const inset = theme.num('space.3');
  const timer: DesignNode[] =
    status === 'error'
      ? []
      : [
          frame('timer', 'time left', [], {
            h: 'fill',
            v: 'fix',
            height: 4,
            pinBottom: true,
            fill: mixPaint(theme.color('text'), 0.35),
          }),
        ];
  return frame(
    'toast',
    'Toast',
    [
      {
        ...iconDesign(icons.get(statusIcons[status]) as Icon, small * 1.4, theme.color('text'), {
          instance: true,
        }),
        margin: [small * 0.1, 0, 0, 0] as const,
      },
      frame('body', 'body', words, {
        h: 'fill',
        layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]),
      }),
      closeButton(theme, icons.get('close') as Icon, ground, state),
      ...timer,
    ],
    {
      h: 'fix',
      // The stack is 24rem wide, line included.
      width: 382,
      layout: flex('row', inset, [inset, inset, px(inset.value + 4), inset]),
      fill: ground,
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
      shadows: [theme.shadow('lift')],
      clip: true,
    },
  );
}

const statuses: readonly Status[] = ['info', 'ok', 'warn', 'error'];

/** Toast: a real-time alert from away from this screen, in its tone's paper, lifted; with its detail and link or only the title; the X at rest, hovered, focused; the bar of the time left (never on an error). */
export function toastSet(theme: Theme, icons: ReadonlyMap<string, Icon>): ComponentSet {
  const variants = statuses.flatMap((status) =>
    [
      ['full', 'default'],
      ['title', 'default'],
      ['full', 'hover'],
      ['full', 'focus'],
    ].map(([content = '', state = '']) => ({
      props: [status, content, state],
      design: toast(theme, icons, status, content, state),
    })),
  );
  return {
    key: 'toast',
    name: 'Toast',
    properties: ['Status', 'Content', 'Close'],
    variants,
    width: 880,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const closeStyles: Record<string, string> = {
  hover: ' style="background: color-mix(in oklch, var(--feitio-color-text) 8%, transparent)"',
  focus:
    ' style="outline: var(--feitio-focus-width) solid var(--feitio-color-accent); outline-offset: var(--feitio-focus-offset)"',
};

function toastMarkup([
  status = 'info',
  content = 'full',
  state = 'default',
]: readonly string[]): string {
  const known = status as Status;
  const [title, detail, link] = copy[known];
  const attrs = status === 'info' ? '' : ` data-status="${status}"`;
  const more =
    content === 'full' ? `<p>${detail}</p><a class="feitio-link" href="#">${link}</a>` : '';
  const timer = status === 'error' ? '' : '<span class="timer" aria-hidden="true"></span>';
  return `<div class="feitio-toast" data-ref${attrs} style="width: 384px">${iconMarkup(statusIcons[known])}<div class="body"><strong>${title}</strong>${more}</div><button type="button" class="close" aria-label="Close the alert"${closeStyles[state] ?? ''}>${iconMarkup('close')}</button>${timer}</div>`;
}

function toastSets(kit: Kit) {
  return [toastSet(kit.theme, new Map(kit.icons.map((i) => [i.name, i])))];
}

function toastReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'toast' ? toastMarkup(props) : undefined;
}

export const toastComponent: ComponentDefinition = {
  name: 'Toast',
  sets: toastSets,
  reference: toastReference,
};
