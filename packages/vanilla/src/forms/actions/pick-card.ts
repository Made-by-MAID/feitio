/**
 * The button of a card in a row of Radios cards ("Pick text B"): picks its card, as a tap on the
 * card's header would, and leaves the focus on the card's radio.
 */
export function pickCard(button: HTMLElement): void {
  const radio = button
    .closest('.feitio-choice-card')
    ?.querySelector<HTMLInputElement>(':scope > .head input[type="radio"]');
  if (!radio || radio.disabled) return;
  // A click, as a person's: the browser checks it and says so (input, change), and React hears it.
  radio.click();
  radio.focus();
}
