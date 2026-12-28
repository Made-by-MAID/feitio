import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { liftStyle } from '../../modules/render/calculations/markup.ts';
import { smallButton } from './controls.ts';
import { lineRoom, restyled, wideLine } from './parts.ts';

const width = 560;

type Message = {
  readonly id: string;
  readonly from: 'me' | 'them' | 'event';
  readonly who?: string;
  readonly time?: string;
  readonly text: string;
  readonly writing?: boolean;
  readonly failed?: string;
};

const opening: readonly Message[] = [
  { id: 'm1', from: 'event', text: 'Today' },
  {
    id: 'm2',
    from: 'them',
    who: 'MAID',
    time: '09:20',
    text: 'I drafted the post about the icons. Do you want the opening shorter, or warmer?',
  },
  { id: 'm3', from: 'me', who: 'You', time: '09:21', text: 'Shorter, and warmer.' },
];
const endings: Record<string, Message> = {
  conversation: {
    id: 'm4',
    from: 'them',
    who: 'MAID',
    time: '09:22',
    text: 'Done: two lines now.',
  },
  writing: { id: 'm4', from: 'them', who: 'MAID', text: 'Writing…', writing: true },
  failed: {
    id: 'm4',
    from: 'me',
    who: 'You',
    time: '09:23',
    text: 'Publish it at noon.',
    failed: 'Not sent: the connection dropped.',
  },
  'new-messages': {
    id: 'm4',
    from: 'them',
    who: 'MAID',
    time: '09:22',
    text: 'Done: two lines now.',
  },
};

/** The widest a message gets: 78% of the log, its paddings and line inside. */
export function messageTextWidth(logWidth: number, inline: number, border: number): number {
  return logWidth * 0.78 - 2 * inline - 2 * border;
}

function bubble(
  theme: Theme,
  check: Icon,
  message: Message,
  index: number,
  logWidth: number,
): FrameNode {
  if (message.from === 'event') {
    return frame(
      `event-${index}`,
      'event',
      [text('text', message.text, theme.text('ui-small', 'text-soft'))],
      {
        alignSelf: 'center',
        layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]),
      },
    );
  }
  const border = theme.num('border.width').value;
  const failed = message.failed !== undefined;
  const ring = failed ? 2 * border : border;
  const inline = theme.num('space.3');
  const block = theme.num('space.2');
  const head: DesignNode[] = [
    // The who line is set with the font shorthand: its line is the face's own (1.2), the name heavy.
    text(
      'who',
      message.who ?? '',
      restyled(theme, 'ui-small-bold', 'text', { weight: theme.num('font-weight.heavy').value }),
    ),
    ...(message.time
      ? [text('time', ` · ${message.time}`, theme.text('ui-small', 'text-soft'))]
      : []),
  ];
  const whoLine = frame('who', 'who', head, {
    layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]),
  });
  const max = messageTextWidth(logWidth, inline.value, border);
  const long = message.text.length > 40;
  const body = text(
    'text',
    message.text,
    message.writing
      ? theme.text('caption', 'text-soft')
      : restyled(theme, 'body', 'text', { size: theme.num('font-size.small').value }),
    long ? { h: 'fix', width: max } : {},
  );
  const why: DesignNode[] = failed
    ? [
        text('why', message.failed as string, theme.text('ui-small-bold', 'error')),
        smallButton(theme, check, 'Send again'),
      ]
    : [];
  const mine = message.from === 'me';
  return frame(`message-${index}`, mine ? 'mine' : 'theirs', [whoLine, body, ...why], {
    alignSelf: mine ? 'end' : 'start',
    layout: flex('column', theme.num('space.1'), [block, inline, block, inline]),
    fill: theme.color(mine ? 'surface-raised' : 'surface-top'),
    stroke: wideLine(theme.color(failed ? 'error' : mine ? 'surface-raised' : 'line'), ring),
    radius: corners(theme),
    margin: lineRoom(ring),
  });
}

/** The "New messages" link at the log's foot, lifted, centred: pinned across the bottom of the thread. */
function newMessages(theme: Theme, check: Icon): FrameNode {
  const link = { ...smallButton(theme, check, 'New messages'), shadows: [theme.shadow('lift')] };
  const room = theme.num('space.3');
  return frame('new', 'new messages', [link], {
    h: 'fill',
    pinBottom: true,
    layout: flex('row', px(0), [px(0), px(0), room, px(0)], { justify: 'center' }),
  });
}

function chatThread(theme: Theme, check: Icon, state: string): FrameNode {
  const inset = theme.num('space.3');
  const logWidth = width - 2 * inset.value;
  const messages = [...opening, endings[state] as Message];
  const log = frame(
    'log',
    'log',
    [
      frame(
        'messages',
        'messages',
        messages.map((m, i) => bubble(theme, check, m, i, logWidth)),
        {
          h: 'fill',
          layout: flex('column', theme.num('space.3'), [px(0), px(0), px(0), px(0)]),
        },
      ),
    ],
    {
      h: 'fill',
      layout: flex('column', px(0), [inset, inset, inset, inset]),
      radius: corners(theme),
    },
  );
  return frame(
    'chat-thread',
    'ChatThread',
    [log, ...(state === 'new-messages' ? [newMessages(theme, check)] : [])],
    {
      h: 'fix',
      width,
      layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** ChatThread: yours on the right on raised paper, theirs on the left on top paper, events centred; the other side writing, a message not sent, new messages below. */
export function chatThreadSet(theme: Theme, check: Icon): ComponentSet {
  const variants = Object.keys(endings).map((state) => ({
    props: [state],
    design: chatThread(theme, check, state),
  }));
  return { key: 'chat-thread', name: 'ChatThread', properties: ['State'], variants, width: 1240 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function messageMarkup(m: Message): string {
  if (m.from === 'event') return `<li class="event"><p>${m.text}</p></li>`;
  const status = m.failed ? ' data-status="failed"' : m.writing ? ' data-status="writing"' : '';
  const time = m.time ? `<span class="time"> · ${m.time}</span>` : '';
  const why = m.failed
    ? `<p class="why">${m.failed}</p><button type="button" class="feitio-button" data-size="small">Send again</button>`
    : '';
  return `<li class="message" data-from="${m.from}"${status}><span class="who">${m.who}${time}</span><p class="text">${m.text}</p>${why}</li>`;
}

function chatThreadMarkup([state = 'conversation']: readonly string[]): string {
  const messages = [...opening, endings[state] as Message].map(messageMarkup).join('');
  const link =
    state === 'new-messages'
      ? `<a class="new feitio-button" data-size="small" href="#" style="${liftStyle}">New messages</a>`
      : '';
  return `<div class="feitio-chat-thread" data-ref style="width: ${width}px"><div class="log" role="log" aria-label="Conversation with MAID" tabindex="0"><ol class="messages">${messages}</ol><span class="end" tabindex="-1"></span></div>${link}</div>`;
}

function chatThreadSets(kit: Kit) {
  return [chatThreadSet(kit.theme, kit.icon('check'))];
}

function chatThreadReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'chat-thread' ? chatThreadMarkup(props) : undefined;
}

export const chatThreadComponent: ComponentDefinition = {
  name: 'ChatThread',
  sets: chatThreadSets,
  reference: chatThreadReference,
};
