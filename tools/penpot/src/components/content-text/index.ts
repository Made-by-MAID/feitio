import type { ComponentDefinition } from '../../modules/catalog/data/component-definition.ts';
import { blockComponent } from './block.ts';
import { dividerComponent } from './divider.ts';
import { gridComponent } from './grid.ts';
import { headingComponent } from './heading.ts';
import { inlineComponent } from './inline.ts';
import { kbdComponent } from './kbd.ts';
import { masonryComponent } from './masonry.ts';
import { skipLinkComponent } from './skip-link.ts';
import { stackComponent } from './stack.ts';
import { swatchComponent } from './swatch.ts';
import { textComponent } from './text.ts';
import { visuallyHiddenComponent } from './visually-hidden.ts';

/** The components drawn so far for this file: one line per component, in any order (the file's list sets the order). */
export const definitions: readonly ComponentDefinition[] = [
  headingComponent,
  textComponent,
  dividerComponent,
  kbdComponent,
  skipLinkComponent,
  visuallyHiddenComponent,
  blockComponent,
  swatchComponent,
  stackComponent,
  inlineComponent,
  gridComponent,
  masonryComponent,
];
