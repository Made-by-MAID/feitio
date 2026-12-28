import type { ComponentDefinition } from '../../modules/catalog/data/component-definition.ts';
import { buttonComponent } from './button.ts';
import { calendarComponent } from './calendar.ts';
import { checkboxComponent } from './checkbox.ts';
import { comboboxComponent } from './combobox.ts';
import { dateInputComponent } from './date-input.ts';
import { dateRangeInputComponent } from './date-range-input.ts';
import { filterFieldComponent } from './filter-field.ts';
import { linkCardComponent } from './link-card.ts';
import { multiSelectorComponent } from './multi-selector.ts';
import { segmentedControlComponent } from './segmented-control.ts';
import { textInputComponent } from './text-input.ts';
import { timeInputComponent } from './time-input.ts';

/** The components drawn so far for this file: one line per component, in any order (the file's list sets the order). */
export const definitions: readonly ComponentDefinition[] = [
  buttonComponent,
  linkCardComponent,
  textInputComponent,
  checkboxComponent,
  segmentedControlComponent,
  timeInputComponent,
  dateInputComponent,
  calendarComponent,
  dateRangeInputComponent,
  filterFieldComponent,
  comboboxComponent,
  multiSelectorComponent,
];
