import { describe, expect, test } from 'bun:test';
import { focusStyle, iconMarkup, liftStyle } from './markup.ts';

describe('markup helpers', () => {
  test('an icon from the inlined sprite, with an optional style', () => {
    expect(iconMarkup('check')).toBe(
      '<svg class="feitio-icon" aria-hidden="true"><use href="#feitio-check"/></svg>',
    );
    expect(iconMarkup('check', 'width: 1px')).toContain('style="width: 1px"');
  });

  test('hover and focus as the CSS they turn on', () => {
    expect(liftStyle).toContain('--feitio-shadow-lift');
    expect(focusStyle).toContain('--feitio-focus-offset');
  });
});
