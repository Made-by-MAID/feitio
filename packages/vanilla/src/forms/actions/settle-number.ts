import { formatNumber, numberFits, parseNumber } from '../calculations/number-values.ts';
import { announce } from './announce.ts';

function limit(value: string | undefined): number | undefined {
  return value === undefined || value === '' ? undefined : Number(value);
}

/**
 * A NumberInput when the person leaves it: a number it takes is written back the Brazilian way
 * ("1250,5" becomes "1.250,50"), kept plain in its hidden input ("1250.50") and said with a
 * feitio-change event; anything else is marked invalid and keeps its text, for the page's error to
 * explain. Empty is no value, not an error.
 */
export function settleNumber(input: HTMLInputElement): void {
  const field = input.closest<HTMLElement>('.feitio-number');
  if (!field) return;
  const decimals = Number(input.dataset.decimals ?? 0);
  const typed = input.value.trim();
  const value = parseNumber(typed);
  const fits =
    value !== undefined &&
    numberFits(value, decimals, limit(input.dataset.min), limit(input.dataset.max));
  if (fits) input.value = formatNumber(value, decimals);
  if ((fits || typed === '') && input.dataset.invalid === undefined)
    input.removeAttribute('aria-invalid');
  if (!fits && typed !== '') input.setAttribute('aria-invalid', 'true');
  const plain = fits ? value.toFixed(decimals) : '';
  const hidden = field.querySelector<HTMLInputElement>('input[type="hidden"]');
  if (hidden) hidden.value = plain;
  if (field.dataset.value === plain) return;
  field.dataset.value = plain;
  announce(field, 'feitio-change', { value: fits ? value : null });
}
