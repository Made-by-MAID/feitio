import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { button, none } from '../navigation/parts.ts';

/** 28rem, the line included: the line sits outside the board. */
const width = 446;

const copy = {
  question: [
    'Pause the 12 reminders?',
    'You can turn them back on in Settings.',
    'Pause reminders',
  ],
  danger: [
    'Delete the 12 reminders?',
    'They go for good: there is no way back.',
    'Delete 12 reminders',
  ],
  confirm: [
    'Delete the Feitio project?',
    'Its 48 notes and 12 reminders go for good.',
    'Delete project',
  ],
} as const;

/** The field that asks for the word before the danger action turns on: empty, or with the word typed. */
function confirmField(theme: Theme, typed: boolean): FrameNode {
  const border = theme.num('border.width').value;
  const inset = theme.num('space.3');
  const input = frame(
    'input',
    'input',
    typed ? [text('value', 'delete', theme.text('ui-body', 'text'))] : [],
    {
      h: 'fill',
      layout: flex('row', px(0), [px(0), inset, px(0), inset], { align: 'center' }),
      minH: theme.num('control.min-size').value - 2 * border,
      margin: [border, border, border, border],
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
    },
  );
  return frame(
    'field',
    'field',
    [text('label', 'Type “delete” to confirm', theme.text('ui-small-bold', 'text')), input],
    {
      h: 'fill',
      layout: flex('column', px(theme.num('space.1').value - border), none()),
      margin: [theme.num('space.4').value, 0, 0, 0],
    },
  );
}

/**
 * The answers, one under the other, as wide as the dialog: the action (orange, or wine when it destroys) and
 * Cancel, which takes the focus when it opens. Each keeps room for its line, which sits outside its board.
 */
function answers(theme: Theme, kind: string, state: string): FrameNode {
  const border = theme.num('border.width').value;
  const [, , action] = copy[copyOf(kind)];
  const locked = kind === 'confirm';
  const room: [number, number, number, number] = [border, border, border, border];
  return frame(
    'actions',
    'actions',
    [
      {
        ...button(theme, {
          key: 'action',
          word: action,
          variant: kind === 'question' ? 'primary' : 'danger',
          size: 'medium',
          fill: true,
          state: locked ? 'disabled' : 'default',
        }),
        margin: room,
      },
      {
        ...button(theme, {
          key: 'cancel',
          word: 'Cancel',
          size: 'medium',
          fill: true,
          state: state === 'focus' ? 'focus' : 'default',
        }),
        margin: room,
      },
    ],
    {
      h: 'fill',
      layout: flex('column', px(theme.num('space.3').value - 2 * border), none()),
      margin: [theme.num('space.4').value, 0, 0, 0],
    },
  );
}

/** The words of a kind: a typed confirmation says what an empty one says. */
function copyOf(kind: string): keyof typeof copy {
  return kind === 'confirm-typed' ? 'confirm' : (kind as keyof typeof copy);
}

function dialog(theme: Theme, kind: string, state: string): FrameNode {
  const [title, body] = copy[copyOf(kind)];
  const confirm = kind === 'confirm' || kind === 'confirm-typed';
  const children: DesignNode[] = [
    text('title', title, theme.text('h3', 'text'), { h: 'fill' }),
    text('text', body, theme.text('caption', 'text'), {
      h: 'fill',
      margin: [theme.num('space.2').value, 0, 0, 0],
    }),
    ...(confirm ? [confirmField(theme, kind === 'confirm-typed')] : []),
    answers(theme, kind, state),
  ];
  const inset = theme.num('space.4');
  return frame('dialog', 'Dialog', children, {
    h: 'fix',
    width,
    layout: flex('column', px(0), [inset, inset, inset, inset]),
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('text')),
    radius: corners(theme),
    shadows: [theme.shadow('lift')],
  });
}

/**
 * Dialog: a question before a big action, on lifted paper in the middle of the screen: to pause, to delete
 * (wine), to delete a lot (the word to type first, the action off until it is typed); Cancel focused on open.
 */
export function dialogSet(theme: Theme): ComponentSet {
  const variants = [
    ['question', 'default'],
    ['question', 'focus'],
    ['danger', 'default'],
    ['confirm', 'default'],
    ['confirm-typed', 'default'],
  ].map(([kind, state]) => ({
    props: [kind as string, state as string],
    design: dialog(theme, kind as string, state as string),
  }));
  return { key: 'dialog', name: 'Dialog', properties: ['Kind', 'State'], variants, width: 1500 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function dialogMarkup([kind, state]: readonly string[]): string {
  const [title, body, action] = copy[copyOf(kind ?? 'question')];
  const confirm = kind === 'confirm' || kind === 'confirm-typed';
  const field = confirm
    ? `<div class="feitio-field"><label class="feitio-label">Type “delete” to confirm</label><input class="feitio-input" autocomplete="off"${kind === 'confirm-typed' ? ' value="delete"' : ''}></div>`
    : '';
  const variant = kind === 'question' ? 'primary' : 'danger';
  const cancelFocus = state === 'focus' ? ` style="${focusStyle}"` : '';
  return `<dialog open class="feitio-dialog" data-ref style="position: static; margin: 0; opacity: 1; translate: none; inline-size: ${width + 2}px"><form method="dialog"><h2>${title}</h2><div><p>${body}</p></div>${field}<div class="actions"><button type="submit" class="feitio-button" data-variant="${variant}"${kind === 'confirm' ? ' disabled' : ''}>${action}</button><button type="submit" class="feitio-button"${cancelFocus}>Cancel</button></div></form></dialog>`;
}

function dialogSets(kit: Kit) {
  return [dialogSet(kit.theme)];
}

function dialogReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'dialog' ? dialogMarkup(props) : undefined;
}

export const dialogComponent: ComponentDefinition = {
  name: 'Dialog',
  sets: dialogSets,
  reference: dialogReference,
};
