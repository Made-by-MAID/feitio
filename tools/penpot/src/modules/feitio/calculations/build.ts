import type {
  Bound,
  DesignNode,
  FlexLayout,
  FrameNode,
  Paint,
  Stroke,
  TextNode,
  TextStyle,
} from '../../design/data/node.ts';
import type { Theme } from './make-theme.ts';

/** Small constructors for component designs: a board, a text, a flex layout, a line, the hand-cut corners. */
export function frame(
  key: string,
  name: string,
  children: DesignNode[],
  attrs: Partial<FrameNode> = {},
): FrameNode {
  return { kind: 'frame', key, name, h: 'auto', v: 'auto', children, ...attrs };
}

export function text(
  key: string,
  value: string,
  style: TextStyle,
  attrs: Partial<TextNode> = {},
): TextNode {
  return { kind: 'text', key, name: key, text: value, h: 'auto', v: 'auto', style, ...attrs };
}

export function px(value: number): Bound<number> {
  return { value };
}

export function flex(
  dir: 'row' | 'column',
  gap: Bound<number>,
  padding: [Bound<number>, Bound<number>, Bound<number>, Bound<number>],
  attrs: Partial<FlexLayout> = {},
): FlexLayout {
  return { dir, gap, padding, align: 'start', justify: 'start', ...attrs };
}

export function corners(theme: Theme): FrameNode['radius'] {
  return ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map((c) =>
    theme.num(`radius.${c}`),
  ) as [Bound<number>, Bound<number>, Bound<number>, Bound<number>];
}

/** Feitio's ink line: the border width token, outside the board as a CSS border sits outside the padding. */
export function line(theme: Theme, paint: Paint, style: 'solid' | 'dashed' = 'solid'): Stroke {
  return { paint, width: theme.num('border.width'), style, align: 'outer' };
}
