import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode, TextStyle } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './input-box.ts';
import { smallButton } from './small-button.ts';

const states = ['empty', 'typed', 'focus', 'sending', 'off', 'off-action'] as const;
type State = (typeof states)[number];

/** The width the composer is given (it takes the line). */
const width = 400;
const message = 'Can you move the post to Thursday morning?';
const reason = 'The assistant is offline. Messages wait until it is back.';
const hints: Record<string, string> = { sending: 'Sending…' };
const defaultHint = 'Enter sends · Shift+Enter breaks the line';

/** What is written: the reading face, small, with room between lines. */
function writing(theme: Theme, colour: string): TextStyle {
  return {
    ...theme.text('body', colour),
    size: theme.num('font-size.small').value,
    typography: undefined,
  };
}

/** The field: two lines tall at least (2lh), growing with the words. */
function field(theme: Theme, words: string, colour: string, key: string): FrameNode {
  const style = writing(theme, colour);
  return frame(key, key, [text('words', words, style, { h: 'fill' })], {
    h: 'fill',
    minH: 2 * style.size * style.lineHeight,
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
  });
}

function composer(theme: Theme, state: State): FrameNode {
  const off = state === 'off' || state === 'off-action';
  const ready = state === 'typed' || state === 'focus' || state === 'sending';
  const children: DesignNode[] = off
    ? [
        field(theme, reason, 'text-soft', 'why'),
        ...(state === 'off-action'
          ? [
              frame('row', 'row', [smallButton(theme, 'See the status')], {
                h: 'fill',
                layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)], {
                  align: 'center',
                  justify: 'end',
                }),
              }),
            ]
          : []),
      ]
    : [
        field(theme, ready ? message : 'Write a message', ready ? 'text' : 'text-soft', 'field'),
        frame(
          'row',
          'row',
          [
            text('hint', hints[state] ?? defaultHint, theme.text('ui-small', 'text-soft')),
            smallButton(theme, 'Send', {
              primary: ready,
              disabled: state !== 'typed' && state !== 'focus',
            }),
          ],
          {
            h: 'fill',
            layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)], {
              align: 'center',
              justify: 'space-between',
            }),
          },
        ),
      ];
  const block = theme.num('space.2');
  const inline = theme.num('space.3');
  return frame('composer', 'ChatComposer', children, {
    h: 'fix',
    width: width - 2 * theme.num('border.width').value,
    layout: flex('column', theme.num('space.2'), [block, inline, block, inline]),
    ...(off ? {} : { fill: theme.color('surface-top') }),
    stroke: line(theme, theme.color(off ? 'line' : 'text')),
    radius: corners(theme),
    ...(state === 'focus' ? focusRing(theme) : {}),
  });
}

/** ChatComposer: empty (Send off), with words (Send in orange), focused, sending, and off with its reason (and an action or not). */
export function chatComposerSet(theme: Theme): ComponentSet {
  const variants = states.map((state) => ({ props: [state], design: composer(theme, state) }));
  return {
    key: 'chat-composer',
    name: 'ChatComposer',
    properties: ['State'],
    variants,
    width: 1000,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function composerMarkup([state = 'empty']: readonly string[]): string {
  const style = `width: ${width}px`;
  if (state === 'off' || state === 'off-action') {
    const action =
      state === 'off-action'
        ? '<div class="row"><a class="feitio-button" data-size="small" href="#">See the status</a></div>'
        : '';
    return `<div class="feitio-chat-composer" data-ref data-state="off" style="${style}"><p class="why">${reason}</p>${action}</div>`;
  }
  const ready = state !== 'empty';
  const send = ready
    ? `<button type="submit" class="feitio-button" data-size="small" data-variant="primary"${state === 'sending' ? ' aria-disabled="true"' : ''}>Send</button>`
    : '<button type="submit" class="feitio-button" data-size="small" disabled>Send</button>';
  const ring = state === 'focus' ? `; ${focusStyle}` : '';
  return `<form class="feitio-chat-composer" data-ref${state === 'sending' ? ' data-state="sending"' : ''} style="${style}${ring}"><textarea rows="2" placeholder="Write a message">${ready ? message : ''}</textarea><div class="row"><span class="hint">${hints[state] ?? defaultHint}</span>${send}</div></form>`;
}

function chatComposerSets(kit: Kit) {
  return [chatComposerSet(kit.theme)];
}

function chatComposerReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'chat-composer' ? composerMarkup(props) : undefined;
}

export const chatComposerComponent: ComponentDefinition = {
  name: 'ChatComposer',
  sets: chatComposerSets,
  reference: chatComposerReference,
};
