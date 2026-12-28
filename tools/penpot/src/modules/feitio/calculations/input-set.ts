import type { DesignNode, FrameNode } from '../../design/data/node.ts';
import type { ComponentSet } from '../data/component-set.ts';
import type { Icon } from '../data/icon.ts';
import { corners, flex, frame, line, px, text } from './build.ts';
import { iconDesign } from './icon-design.ts';
import type { Theme } from './make-theme.ts';

function field(theme: Theme, close: Icon, state: string): FrameNode {
  const disabled = state === 'disabled';
  const error = state === 'error';
  const border = theme.num('border.width').value;
  const focus = theme.num('focus.width').value;
  const offset = theme.num('focus.offset').value;
  const inset = theme.num('space.3');
  const input = frame(
    'input',
    'input',
    [text('value', 'voce@exemplo.com', theme.text('ui-body', 'text-soft'))],
    {
      h: 'fill',
      layout: flex('row', px(0), [px(0), inset, px(0), inset], { align: 'center' }),
      minH: theme.num('control.min-size').value - 2 * border,
      fill: theme.color(disabled ? 'surface-raised' : 'surface-top'),
      stroke: line(theme, theme.color(error ? 'error' : 'text'), disabled ? 'dashed' : 'solid'),
      radius: corners(theme),
      // The focus ring: a line of the page's colour fills the offset, the accent is a hard spread beyond it.
      ...(state === 'focus'
        ? {
            halo: {
              paint: theme.color('surface'),
              width: px(border + offset),
              style: 'solid' as const,
              align: 'outer' as const,
            },
            shadows: [
              {
                value: {
                  x: 0,
                  y: 0,
                  blur: 0,
                  spread: border + offset + focus,
                  color: theme.color('accent').value,
                },
              },
            ],
          }
        : {}),
    },
  );
  const message: DesignNode[] = error
    ? [
        frame(
          'error',
          'error message',
          [
            iconDesign(close, 21.6, theme.color('error'), { instance: true }),
            text('message', 'Informe um e-mail válido', theme.text('ui-small-bold', 'error')),
          ],
          {
            layout: flex('row', theme.num('space.1'), [px(0), px(0), px(0), px(0)], {
              align: 'center',
            }),
          },
        ),
      ]
    : [];
  return frame(
    'field',
    'Input',
    [text('label', 'E-mail', theme.text('ui-small-bold', 'text')), input, ...message],
    {
      h: 'fix',
      width: 320,
      layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** Input with its label (Field + TextInput): at rest with the placeholder, focused, with an error, disabled. */
export function inputSet(theme: Theme, close: Icon): ComponentSet {
  const variants = ['default', 'focus', 'error', 'disabled'].map((state) => ({
    props: [state],
    design: field(theme, close, state),
  }));
  return { key: 'input', name: 'Input', properties: ['State'], variants, width: 760 };
}
