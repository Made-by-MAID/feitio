import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, Stroke } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup, liftStyle } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './focus-ring.ts';

const looks = {
  default: { fill: 'surface-top', line: 'text', ink: 'text' },
  primary: { fill: 'accent', line: 'accent', ink: 'on-accent' },
  danger: { fill: 'surface-top', line: 'error', ink: 'error' },
} as const;

export type Look = keyof typeof looks;

const sizes = {
  small: {
    block: 'control.padding-block-small',
    inline: 'control.padding-inline-small',
    gap: 'space.1',
    least: 'control.min-size-small',
    typography: 'ui-small-bold',
  },
  medium: {
    block: 'control.padding-block',
    inline: 'control.padding-inline',
    gap: 'space.2',
    least: 'control.min-size',
    typography: 'ui-small-bold',
  },
  large: {
    block: 'control.padding-block-large',
    inline: 'control.padding-inline-large',
    gap: 'space.2',
    least: 'control.min-size-large',
    typography: 'ui-body-bold',
  },
} as const;

export type Size = keyof typeof sizes;

export const buttonStates = ['default', 'hover', 'focus', 'pressed', 'disabled', 'busy'] as const;

/** Busy is aria-busy with aria-disabled: it waits, ignores another tap and looks disabled. */
function isOff(state: string): boolean {
  return state === 'disabled' || state === 'busy';
}

/** The ink a disabled button writes in: soft, unless its variant's own colour wins in the CSS (it comes later). */
function inkOf(look: Look, state: string): string {
  return isOff(state) && look === 'default' ? 'text-soft' : looks[look].ink;
}

/**
 * The line: dashed when disabled, except on the primary, whose accent background reaches under its
 * accent border, so the dashes cannot be seen and it reads as a plain accent box.
 */
function lineOf(theme: Theme, look: Look, state: string): Stroke {
  const dashed = isOff(state) && look !== 'primary';
  return line(theme, theme.color(looks[look].line), dashed ? 'dashed' : 'solid');
}

function stateEffects(theme: Theme, state: string): Partial<FrameNode> {
  if (state === 'hover') return { shadows: [theme.shadow('lift')] };
  if (state === 'focus') return focusRing(theme);
  return {};
}

/** A Button's design; other components draw theirs with it, in their own words. */
export function buttonDesign(
  theme: Theme,
  icon: Icon,
  look: Look,
  size: Size,
  withIcon: boolean,
  state: string,
  words = state === 'busy' ? 'Saving…' : 'Save',
): FrameNode {
  const s = sizes[size];
  const style = theme.text(s.typography, inkOf(look, state));
  const label = text('label', words, style);
  const block = theme.num(s.block);
  const inline = theme.num(s.inline);
  const border = theme.num('border.width').value;
  return frame(
    'button',
    'Button',
    [
      ...(withIcon
        ? [iconDesign(icon, style.size * 1.1, theme.color(inkOf(look, state)), { instance: true })]
        : []),
      label,
    ],
    {
      layout: flex('row', theme.num(s.gap), [block, inline, block, inline], {
        align: 'center',
        justify: 'center',
      }),
      // The least height is the CSS one less the line, which sits outside the board.
      minH: theme.num(s.least).value - 2 * border,
      fill: theme.color(looks[look].fill),
      stroke: lineOf(theme, look, state),
      radius: corners(theme),
      ...stateEffects(theme, state),
    },
  );
}

/**
 * Button: default, primary (one per screen) and danger; small, medium and large; with an icon or not;
 * at rest, hovered (lifted), focused (the ring), pressed (flat on the table), disabled and busy.
 */
export function buttonSet(theme: Theme, icon: Icon): ComponentSet {
  const variants = (['default', 'primary', 'danger'] as const).flatMap((look) =>
    (['small', 'medium', 'large'] as const).flatMap((size) =>
      ['no', 'yes'].flatMap((withIcon) =>
        buttonStates.map((state) => ({
          props: [look, size, withIcon, state],
          design: buttonDesign(theme, icon, look, size, withIcon === 'yes', state),
        })),
      ),
    ),
  );
  return {
    key: 'button',
    name: 'Button',
    properties: ['Variant', 'Size', 'Icon', 'State'],
    variants,
    width: 1200,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const stateAttrs: Record<string, string> = {
  default: '',
  hover: ` style="${liftStyle}"`,
  focus: ` style="${focusStyle}"`,
  pressed: ' style="box-shadow: none; translate: 1px 1px"',
  disabled: ' disabled',
  busy: ' aria-busy="true" aria-disabled="true"',
};

function buttonMarkup([variant, size, withIcon, state]: readonly string[]): string {
  const attrs = [
    variant === 'default' ? '' : ` data-variant="${variant}"`,
    size === 'medium' ? '' : ` data-size="${size}"`,
    stateAttrs[state ?? 'default'],
  ].join('');
  const word = state === 'busy' ? 'Saving…' : 'Save';
  return `<button class="feitio-button" data-ref${attrs}>${withIcon === 'yes' ? iconMarkup('check') : ''}${word}</button>`;
}

function buttonSets(kit: Kit) {
  return [buttonSet(kit.theme, kit.icon('check'))];
}

function buttonReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'button' ? buttonMarkup(props) : undefined;
}

export const buttonComponent: ComponentDefinition = {
  name: 'Button',
  sets: buttonSets,
  reference: buttonReference,
};
