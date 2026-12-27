/**
 * Numbers the Brazilian way: a comma before the decimals, a dot between the thousands ("1.250,00").
 */

const GROUPED = /^-?\d{1,3}(\.\d{3})+(,\d+)?$/;
const PLAIN = /^-?\d+(,\d+)?$/;

/** The number a typed text means ("1.250,5" is 1250.5), or undefined when it is not one. */
export function parseNumber(text: string): number | undefined {
  const typed = text.trim().replace(/\s/g, '');
  if (!GROUPED.test(typed) && !PLAIN.test(typed)) return undefined;
  return Number(typed.replace(/\./g, '').replace(',', '.'));
}

/** A number as it is shown: the thousands with dots, and exactly `decimals` digits after a comma. */
export function formatNumber(value: number, decimals = 0): string {
  const [whole = '0', fraction] = Math.abs(value).toFixed(decimals).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = value < 0 && Number(Math.abs(value).toFixed(decimals)) !== 0 ? '-' : '';
  return `${sign}${grouped}${fraction ? `,${fraction}` : ''}`;
}

/**
 * Whether a number fits what the field takes: no more decimals than it shows, and within min and max.
 * A field with no decimals takes whole numbers only.
 */
export function numberFits(value: number, decimals = 0, min?: number, max?: number): boolean {
  if (Number(value.toFixed(decimals)) !== value) return false;
  if (min !== undefined && value < min) return false;
  if (max !== undefined && value > max) return false;
  return true;
}

/** The characters of a one-time code a field takes, in order, up to its length: the rest fall. */
export function keepCode(
  text: string,
  length: number,
  kind: 'numeric' | 'text' = 'numeric',
): string {
  const accepted = kind === 'numeric' ? /[0-9]/ : /[a-z0-9]/i;
  return [...text]
    .filter((character) => accepted.test(character))
    .join('')
    .slice(0, length)
    .toUpperCase();
}
