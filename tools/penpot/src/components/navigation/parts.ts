import type {
  Bound,
  DesignNode,
  FrameNode,
  Paint,
  TextStyle,
} from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import type { Shadow } from '../../modules/tokens/calculations/resolve-tokens.ts';

/** The parts the navigation and overlay components share: a small button, the focus ring, a rule, no padding. */

export function none(): [Bound<number>, Bound<number>, Bound<number>, Bound<number>] {
  return [px(0), px(0), px(0), px(0)];
}

/** A line nobody sees: a CSS `border: 1px solid transparent` that keeps the box the same size in every state. */
export function clear(): Paint {
  return { value: { hex: '#000000', opacity: 0 } };
}

/**
 * The focus ring as `:focus-visible` draws it: a line of the page's colour fills the offset and the accent
 * is a hard spread beyond it. `border` is the width of the element's own line (0 when it has none).
 */
export function focusRing(theme: Theme, border: number): Pick<FrameNode, 'halo' | 'shadows'> {
  const offset = theme.num('focus.offset').value;
  const focus = theme.num('focus.width').value;
  return {
    halo: {
      paint: theme.color('surface'),
      width: px(border + offset),
      style: 'solid',
      align: 'outer',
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
  };
}

/**
 * The focus ring around something with no paper of its own (a link, a summary): a shadow would follow
 * its words, so the ring is two outer lines, the page's colour over the offset and the accent beyond.
 * `border` is the width of a line nobody sees that the element keeps (a transparent CSS border).
 */
export function outlineRing(theme: Theme, border = 0): Pick<FrameNode, 'stroke' | 'halo'> {
  const offset = theme.num('focus.offset').value;
  const focus = theme.num('focus.width').value;
  return {
    stroke: {
      paint: theme.color('surface'),
      width: px(border + offset),
      style: 'solid',
      align: 'outer',
    },
    halo: {
      paint: theme.color('accent'),
      width: px(border + offset + focus),
      style: 'solid',
      align: 'outer',
    },
  };
}

/**
 * The focus ring around lifted paper, as shadows (Penpot draws the first on top): the page's colour over
 * the offset, the accent beyond it, the lift under both (it shows past the ring only where it reaches).
 */
function liftedRing(theme: Theme, border: number): Pick<FrameNode, 'halo' | 'shadows'> {
  const offset = theme.num('focus.offset').value;
  const [ring] = focusRing(theme, border).shadows ?? [];
  const gap = {
    value: { x: 0, y: 0, blur: 0, spread: border + offset, color: theme.color('surface').value },
  };
  return { halo: undefined, shadows: [gap, ring as Bound<Shadow>, theme.shadow('lift')] };
}

/** The focus ring drawn inside the box (`outline-offset: calc(focus-width * -1)`), where a row would cut it. */
export function insetRing(theme: Theme): Pick<FrameNode, 'stroke'> {
  return {
    stroke: {
      paint: theme.color('accent'),
      width: theme.num('focus.width'),
      style: 'solid',
      align: 'inner',
    },
  };
}

/** A hairline across its board: a CSS `border-block-*` of one side, drawn as a 1px board. */
export function rule(theme: Theme, colour: string, key = 'rule'): FrameNode {
  return frame(key, key, [], {
    h: 'fill',
    v: 'fix',
    height: theme.num('border.width').value,
    fill: theme.color(colour),
  });
}

/** A style from a typography with one value changed: the combination has no token of its own. */
export function restyle(style: TextStyle, change: Partial<TextStyle>): TextStyle {
  return { ...style, ...change, typography: undefined };
}

export type SmallButton = {
  readonly key?: string;
  readonly word: string;
  readonly icon?: Icon;
  /** The icon after the word (Menu), not before it. */
  readonly iconAfter?: boolean;
  readonly variant?: 'default' | 'primary' | 'danger';
  readonly size?: 'small' | 'medium';
  readonly state?: string;
  /** As wide as its board (a Dialog's answers). */
  readonly fill?: boolean;
  /** Lifted at rest (BackToTop). */
  readonly lifted?: boolean;
};

const looks = {
  default: { fill: 'surface-top', line: 'text', ink: 'text' },
  primary: { fill: 'accent', line: 'accent', ink: 'on-accent' },
  danger: { fill: 'surface-top', line: 'error', ink: 'error' },
} as const;

/** Feitio's Button, as the navigation and the overlays use it: small or medium, an icon or not, its states. */
export function button(theme: Theme, options: SmallButton): FrameNode {
  const look = looks[options.variant ?? 'default'];
  const small = (options.size ?? 'small') === 'small';
  const state = options.state ?? 'default';
  const disabled = state === 'disabled';
  const inkName = disabled && look.ink === 'text' ? 'text-soft' : look.ink;
  const ink = theme.color(inkName);
  const word = text('label', options.word, theme.text('ui-small-bold', inkName));
  const icon: DesignNode[] = options.icon
    ? [iconDesign(options.icon, 17.6, ink, { instance: true })]
    : [];
  const block = theme.num(small ? 'control.padding-block-small' : 'control.padding-block');
  const inline = theme.num(small ? 'control.padding-inline-small' : 'control.padding-inline');
  const border = theme.num('border.width').value;
  const lifted = (options.lifted || state === 'hover') && !disabled;
  return frame(
    options.key ?? 'button',
    'Button',
    options.iconAfter ? [word, ...icon] : [...icon, word],
    {
      ...(options.fill ? { h: 'fill' as const } : {}),
      layout: flex(
        'row',
        theme.num(small ? 'space.1' : 'space.2'),
        [block, inline, block, inline],
        {
          align: 'center',
          justify: 'center',
        },
      ),
      minH: theme.num(small ? 'control.min-size-small' : 'control.min-size').value - 2 * border,
      fill: theme.color(look.fill),
      stroke: line(theme, theme.color(look.line), disabled ? 'dashed' : 'solid'),
      radius: corners(theme),
      ...(state === 'focus' ? focusRing(theme, border) : {}),
      ...(lifted ? { shadows: [theme.shadow('lift')] } : {}),
      ...(lifted && state === 'focus' ? liftedRing(theme, border) : {}),
    },
  );
}
