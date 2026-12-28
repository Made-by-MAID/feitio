import type { Rgba } from '../../color/data/rgba.ts';
import type { Shadow } from '../../tokens/calculations/resolve-tokens.ts';

/**
 * The design of a component before it is a Penpot shape: boards with auto layout, texts, paths,
 * each value carrying the token it comes from. The layout fills in where everything goes.
 */
export type Sizing = 'fix' | 'auto' | 'fill';

/** A value and, when it comes from one, the token it is bound to in Penpot. */
export type Bound<T> = { readonly value: T; readonly token?: string };

export type Paint = Bound<Rgba>;

export type Stroke = {
  readonly paint: Paint;
  readonly width: Bound<number>;
  readonly style: 'solid' | 'dashed';
  /**
   * Outer: the line sits outside the board, as a CSS border sits outside its padding, so the padding is
   * the token's value and the board plus its line is as large as Feitio's box.
   */
  readonly align: 'inner' | 'outer' | 'center';
};

export type FlexLayout = {
  readonly dir: 'row' | 'column';
  readonly gap: Bound<number>;
  /** Between lines when it wraps. */
  readonly crossGap?: Bound<number>;
  /** Top, right, bottom, left. */
  readonly padding: readonly [Bound<number>, Bound<number>, Bound<number>, Bound<number>];
  readonly align: 'start' | 'center' | 'end';
  readonly justify: 'start' | 'center' | 'end' | 'space-between';
  readonly wrap?: boolean;
};

type Base = {
  /** Unique among its siblings: the shape's id is made from the path of keys. */
  readonly key: string;
  readonly name: string;
  readonly h: Sizing;
  readonly v: Sizing;
  readonly width?: number;
  readonly height?: number;
  readonly minW?: number;
  readonly minH?: number;
  readonly alignSelf?: 'start' | 'center' | 'end';
  /**
   * Out of the flex flow, pinned to the bottom of its board across its whole width (Penpot: absolute, with
   * left-right and bottom constraints), like a CSS ::after bar with inset-inline: 0 and inset-block-end: 0.
   */
  readonly pinBottom?: boolean;
  /** Room around a child of a flex board: top, right, bottom, left. */
  readonly margin?: readonly [number, number, number, number];
  /** Where a child of a board without layout sits, from the board's corner. */
  readonly at?: { readonly x: number; readonly y: number };
  readonly opacity?: number;
  /** Penpot's touched groups of a shape inside an instance that differs from its main (`stroke-group`...). */
  readonly touched?: readonly string[];
};

export type FrameNode = Base & {
  readonly kind: 'frame';
  readonly layout?: FlexLayout;
  readonly fill?: Paint;
  readonly stroke?: Stroke;
  /** A second line under the first, wider: the gap of a focus ring, in the page's colour. */
  readonly halo?: Stroke;
  /** Top-left, top-right, bottom-right, bottom-left. */
  readonly radius?: readonly [Bound<number>, Bound<number>, Bound<number>, Bound<number>];
  /** Drop shadows, the first drawn first: Feitio's lifted paper, or a focus ring as two hard spreads. */
  readonly shadows?: readonly Bound<Shadow>[];
  readonly clip?: boolean;
  readonly children: readonly DesignNode[];
  /** The board Penpot draws as the file's thumbnail in the dashboard. */
  readonly thumbnail?: boolean;
  /** Set when this board is an instance of a component of the library. */
  readonly instanceOf?: string;
};

export type TextStyle = {
  readonly family: string;
  readonly weight: number;
  readonly italic?: boolean;
  readonly size: number;
  readonly lineHeight: number;
  readonly letterSpacing: number;
  readonly color: Paint;
  readonly underline?: boolean;
  /** The typography token the style comes from. */
  readonly typography?: string;
};

export type TextNode = Base & {
  readonly kind: 'text';
  readonly text: string;
  readonly style: TextStyle;
};

/** A path in the node's own coordinates (0..width, 0..height), as absolute SVG commands M, L, C and Z. */
export type PathNode = Base & {
  readonly kind: 'path';
  readonly d: string;
  readonly fill?: Paint;
  readonly stroke?: Stroke & { readonly cap?: 'round' };
};

export type EllipseNode = Base & { readonly kind: 'ellipse'; readonly fill: Paint };

export type RectNode = Base & {
  readonly kind: 'rect';
  readonly fill: Paint;
  readonly radius?: readonly [Bound<number>, Bound<number>, Bound<number>, Bound<number>];
};

/** A picture uploaded to the file (a docs demo drawn by Feitio's CSS), at a fixed size. */
export type ImageNode = Base & {
  readonly kind: 'image';
  readonly image: {
    readonly id: string;
    readonly width: number;
    readonly height: number;
    readonly mtype: string;
  };
};

export type DesignNode = FrameNode | TextNode | PathNode | EllipseNode | RectNode | ImageNode;

export type Box = {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
};

/** A node placed: its box on the page and, for a text, its lines. */
export type Laid = {
  readonly node: DesignNode;
  readonly box: Box;
  readonly children: readonly Laid[];
  readonly lines?: readonly string[];
};
