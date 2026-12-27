import { wireForms } from './actions/wire-forms.ts';

export { limitCount, matchesFilter, plainText, togglePeriod } from './calculations/form-values.ts';
export { formatNumber, keepCode, numberFits, parseNumber } from './calculations/number-values.ts';

/**
 * The form controls of a page: Switch, SegmentedControl, TimeInput, FilterField, Textarea's limit,
 * NumberInput and OtpField.
 */
export function forms(window: Window, root: Document | HTMLElement = window.document): void {
  wireForms(window, root);
}
