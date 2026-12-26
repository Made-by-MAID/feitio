import { limitCount } from '../calculations/form-values.ts';

/**
 * Updates a Textarea's counter (the element `<id>-count`) to its text. Past the limit the counter says
 * how many are too many and the field is marked invalid; back under it, the mark goes, unless the field
 * is invalid for another reason (data-invalid).
 */
export function countLimit(field: HTMLTextAreaElement): void {
  const limit = Number(field.dataset.limit);
  const count = field.ownerDocument.getElementById(`${field.id}-count`);
  if (!(limit > 0) || !count) return;
  const { text, over } = limitCount(field.value, limit, field.dataset.overLabel ?? 'a mais');
  count.textContent = text;
  if (over) {
    count.dataset.over = '';
    field.setAttribute('aria-invalid', 'true');
  } else {
    delete count.dataset.over;
    if (field.dataset.invalid === undefined) field.removeAttribute('aria-invalid');
  }
}
