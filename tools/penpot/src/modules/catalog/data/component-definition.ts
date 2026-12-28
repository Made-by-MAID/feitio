import type { Theme } from '../../feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../feitio/data/component-set.ts';
import type { Icon } from '../../feitio/data/icon.ts';

/** What a component's design needs: Feitio's day theme (values bound to tokens) and its icons. */
export type Kit = {
  readonly theme: Theme;
  /** An icon of Feitio's sprite by name; throws for one that does not exist. */
  readonly icon: (name: string) => Icon;
  readonly icons: readonly Icon[];
};

/**
 * One of Feitio's components in Penpot: its name as in the docs, the variant sets that draw it (most
 * have one), and the HTML Feitio renders for a variant, which the comparison draws with Feitio's CSS.
 */
export type ComponentDefinition = {
  readonly name: string;
  readonly sets: (kit: Kit) => readonly ComponentSet[];
  /** Undefined when the variant has no HTML counterpart (it is not compared). */
  readonly reference: (setKey: string, props: readonly string[]) => string | undefined;
};
