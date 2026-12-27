import { keepCode } from '../calculations/number-values.ts';
import { announce } from './announce.ts';

/**
 * An OtpField after typing, pasting or the phone's suggestion: only what the code takes stays, each
 * character shows in its box, and the box where the next one goes takes the focus ring. With the last
 * box filled it says so (feitio-otp-complete, with the code) and, inside a form and unless told not
 * to, sends the form.
 */
export function fillCode(input: HTMLInputElement, typed: boolean): void {
  const field = input.closest<HTMLElement>('.feitio-otp');
  if (!field) return;
  const length = Number(field.dataset.length ?? 6);
  const code = keepCode(
    input.value,
    length,
    input.getAttribute('inputmode') === 'numeric' ? 'numeric' : 'text',
  );
  if (code !== input.value) input.value = code;
  // The caret stays after the last character, so a click never splits the code; a selection (all of
  // it, to type over or delete) is left alone.
  if (typed || input.selectionStart === input.selectionEnd)
    input.setSelectionRange(code.length, code.length);
  const boxes = [...field.querySelectorAll<HTMLElement>('.box')];
  boxes.forEach((box, i) => {
    box.textContent = code[i] ?? '';
    if (i === Math.min(code.length, length - 1)) box.dataset.active = '';
    else delete box.dataset.active;
  });
  if (!typed || code.length !== length) return;
  announce(field, 'feitio-otp-complete', { code });
  if (field.dataset.autoSubmit !== undefined) input.form?.requestSubmit();
}
