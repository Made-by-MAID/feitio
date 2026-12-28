import type { Bound, FrameNode, Paint, Stroke, TextStyle } from '../../modules/design/data/node.ts';
import { px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';

/** A typography at a line height the CSS inherits from the page (the body's 1.6), no longer its token. */
export function inherited(
  theme: Theme,
  typography: string,
  colour: string,
  lineHeight = 1.6,
): TextStyle {
  return { ...theme.text(typography, colour), lineHeight, typography: undefined };
}

/** A typography in another weight than its token's (Feitio's heavy), at a size of its own. */
export function restyled(
  theme: Theme,
  typography: string,
  colour: string,
  change: Partial<Pick<TextStyle, 'weight' | 'size' | 'lineHeight' | 'italic' | 'underline'>>,
): TextStyle {
  return { ...theme.text(typography, colour), ...change, typography: undefined };
}

/** An outer line of a given width (not the border token: the CSS doubles it, or draws a thick bar). */
export function wideLine(paint: Paint, width: number, style: 'solid' | 'dashed' = 'solid'): Stroke {
  return { paint, width: px(width), style, align: 'outer' };
}

/**
 * The room a child's outer line takes in its parent's flow: Penpot's layout does not count a line, a
 * CSS box does, so the child gets a margin of the line's width all round.
 */
export function lineRoom(width: number): readonly [number, number, number, number] {
  return [width, width, width, width];
}

/** Four equal corners: a circle's, a bar's. */
export function round(value: number): [Bound<number>, Bound<number>, Bound<number>, Bound<number>] {
  return [px(value), px(value), px(value), px(value)];
}

/** The focus ring as `text-input.ts` draws it: a halo of the page's colour in the offset, the accent beyond. */
export function focusRing(theme: Theme): Pick<FrameNode, 'halo' | 'shadows'> {
  const border = theme.num('border.width').value;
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

/** A hairline across its list: a CSS border between rows, drawn as a 1px board of the line colour. */
export function hairline(theme: Theme, key: string): FrameNode {
  return {
    kind: 'frame',
    key,
    name: 'hairline',
    h: 'fill',
    v: 'fix',
    height: theme.num('border.width').value,
    fill: theme.color('line'),
    children: [],
  };
}

/** Rows with a hairline above the first and below each, as the lists' borders draw them. */
export function ruled(theme: Theme, rows: readonly FrameNode[]): FrameNode[] {
  return [
    hairline(theme, 'rule-0'),
    ...rows.flatMap((row, i) => [row, hairline(theme, `rule-${i + 1}`)]),
  ];
}
