import type { ComponentDefinition } from '../../modules/catalog/data/component-definition.ts';
import { buttonComponent } from './button.ts';
import { calendarComponent } from './calendar.ts';
import { chatComposerComponent } from './chat-composer.ts';
import { checkboxComponent } from './checkbox.ts';
import { checkboxTreeComponent } from './checkbox-tree.ts';
import { comboboxComponent } from './combobox.ts';
import { dateInputComponent } from './date-input.ts';
import { dateRangeInputComponent } from './date-range-input.ts';
import { fileInputComponent } from './file-input.ts';
import { filterFieldComponent } from './filter-field.ts';
import { linkCardComponent } from './link-card.ts';
import { markdownEditorComponent } from './markdown-editor.ts';
import { multiSelectorComponent } from './multi-selector.ts';
import { reorderableChecklistComponent } from './reorderable-checklist.ts';
import { reorderableTilesComponent } from './reorderable-tiles.ts';
import { richTextEditorComponent } from './rich-text-editor.ts';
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
  checkboxTreeComponent,
  reorderableChecklistComponent,
  reorderableTilesComponent,
  fileInputComponent,
  chatComposerComponent,
  richTextEditorComponent,
  markdownEditorComponent,
];
