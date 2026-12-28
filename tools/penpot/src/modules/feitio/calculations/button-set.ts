import type { FrameNode } from '../../design/data/node.ts';
import type { ComponentSet } from '../data/component-set.ts';
import type { Icon } from '../data/icon.ts';
import { corners, flex, frame, line, text } from './build.ts';
import { iconDesign } from './icon-design.ts';
import type { Theme } from './make-theme.ts';

const looks = {
  default: { fill: 'surface-top', line: 'text', ink: 'text' },
  primary: { fill: 'accent', line: 'accent', ink: 'on-accent' },
  danger: { fill: 'surface-top', line: 'error', ink: 'error' },
} as const;

type Look = keyof typeof looks;

/** The ink a disabled button writes in: soft, unless its variant's own colour wins in the CSS (it comes later). */
function inkOf(look: Look, state: string): string {
  return state === 'disabled' && look === 'default' ? 'text-soft' : looks[look].ink;
}

function button(
  theme: Theme,
  icon: Icon,
  look: Look,
  size: string,
  withIcon: boolean,
  state: string,
): FrameNode {
  const small = size === 'small';
  const ink = theme.color(inkOf(look, state));
  const label = text('label', 'Salvar', theme.text('ui-small-bold', inkOf(look, state)));
  const block = theme.num(small ? 'control.padding-block-small' : 'control.padding-block');
  const inline = theme.num(small ? 'control.padding-inline-small' : 'control.padding-inline');
  const border = theme.num('border.width').value;
  return frame(
    'button',
    'Button',
    [...(withIcon ? [iconDesign(icon, 17.6, ink, { instance: true })] : []), label],
    {
      layout: flex(
        'row',
        theme.num(small ? 'space.1' : 'space.2'),
        [block, inline, block, inline],
        {
          align: 'center',
          justify: 'center',
        },
      ),
      // The least height is the CSS one less the line, which sits outside the board.
      minH: theme.num(small ? 'control.min-size-small' : 'control.min-size').value - 2 * border,
      fill: theme.color(looks[look].fill),
      stroke: line(theme, theme.color(looks[look].line), state === 'disabled' ? 'dashed' : 'solid'),
      radius: corners(theme),
      ...(state === 'hover' ? { shadows: [theme.shadow('lift')] } : {}),
    },
  );
}

/** Button: default, primary (one per screen) and danger; medium and small; with an icon or not; at rest, hovered, disabled. */
export function buttonSet(theme: Theme, icon: Icon): ComponentSet {
  const variants = (['default', 'primary', 'danger'] as const).flatMap((look) =>
    ['medium', 'small'].flatMap((size) =>
      ['no', 'yes'].flatMap((withIcon) =>
        ['default', 'hover', 'disabled'].map((state) => ({
          props: [look, size, withIcon, state],
          design: button(theme, icon, look, size, withIcon === 'yes', state),
        })),
      ),
    ),
  );
  return {
    key: 'button',
    name: 'Button',
    properties: ['Variant', 'Size', 'Icon', 'State'],
    variants,
    width: 720,
  };
}
