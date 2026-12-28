/** An icon of Feitio's sprite, as its Icon component renders it (the sprite is inlined in the page). */
export function iconMarkup(name: string, style = ''): string {
  return `<svg class="feitio-icon" aria-hidden="true"${style ? ` style="${style}"` : ''}><use href="#feitio-${name}"/></svg>`;
}

/** The hover of a lifted paper, written as the CSS it turns on (a page cannot keep a pointer over it). */
export const liftStyle = 'box-shadow: var(--feitio-shadow-lift)';

/** The focus ring, written as the CSS `:focus-visible` turns on. */
export const focusStyle =
  'outline: var(--feitio-focus-width) solid var(--feitio-color-accent); outline-offset: var(--feitio-focus-offset)';
