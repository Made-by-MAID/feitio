import type { ComponentDefinition } from '../../modules/catalog/data/component-definition.ts';
import { dialogComponent } from './dialog.ts';
import { drawerComponent } from './drawer.ts';
import { infoTipComponent } from './info-tip.ts';

/** The components drawn so far for this file: one line per component, in any order (the file's list sets the order). */
export const definitions: readonly ComponentDefinition[] = [
  infoTipComponent,
  dialogComponent,
  drawerComponent,
];
