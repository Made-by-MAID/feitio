import type { ComponentDefinition } from '../../modules/catalog/data/component-definition.ts';
import { buttonComponent } from './button.ts';
import { checkboxComponent } from './checkbox.ts';
import { fieldComponent } from './field.ts';
import { fieldsetComponent } from './fieldset.ts';
import { linkComponent } from './link.ts';
import { linkCardComponent } from './link-card.ts';
import { menuComponent } from './menu.ts';
import { numberInputComponent } from './number-input.ts';
import { otpFieldComponent } from './otp-field.ts';
import { proposalCardComponent } from './proposal-card.ts';
import { radiosComponent } from './radios.ts';
import { segmentedControlComponent } from './segmented-control.ts';
import { selectComponent } from './select.ts';
import { switchComponent } from './switch.ts';
import { textInputComponent } from './text-input.ts';
import { textareaComponent } from './textarea.ts';

/** The components drawn so far for this file: one line per component, in any order (the file's list sets the order). */
export const definitions: readonly ComponentDefinition[] = [
  buttonComponent,
  linkComponent,
  linkCardComponent,
  menuComponent,
  proposalCardComponent,
  fieldComponent,
  textInputComponent,
  numberInputComponent,
  otpFieldComponent,
  textareaComponent,
  selectComponent,
  checkboxComponent,
  radiosComponent,
  switchComponent,
  segmentedControlComponent,
  fieldsetComponent,
];
