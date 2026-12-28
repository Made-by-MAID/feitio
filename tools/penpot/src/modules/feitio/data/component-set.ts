import type { FrameNode } from '../../design/data/node.ts';

/** One variant of a component: its properties, in the set's order, and its design. */
export type Variant = { readonly props: readonly string[]; readonly design: FrameNode };

/** A Feitio component as a Penpot variant set: the property names and every combination drawn. */
export type ComponentSet = {
  readonly key: string;
  readonly name: string;
  readonly properties: readonly string[];
  readonly variants: readonly Variant[];
  /** How wide the set's board is: the variants wrap inside it. */
  readonly width: number;
};
