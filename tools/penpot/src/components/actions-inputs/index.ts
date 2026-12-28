import type { ComponentDefinition } from '../../modules/catalog/data/component-definition.ts';
import { buttonComponent } from './button.ts';
import { checkboxComponent } from './checkbox.ts';
import { fieldComponent } from './field.ts';
import { linkComponent } from './link.ts';
import { linkCardComponent } from './link-card.ts';
import { segmentedControlComponent } from './segmented-control.ts';
import { textInputComponent } from './text-input.ts';

/** The components drawn so far for this file: one line per component, in any order (the file's list sets the order). */
export const definitions: readonly ComponentDefinition[] = [
  buttonComponent,
  linkComponent,
  linkCardComponent,
  fieldComponent,
  textInputComponent,
  checkboxComponent,
  segmentedControlComponent,
];
