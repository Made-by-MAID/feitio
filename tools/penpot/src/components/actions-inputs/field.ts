import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { inputMarkup, textInput } from './text-input.ts';

/** ErrorMessage: the close icon and the words, bold, in the error colour. */
export function errorMessage(theme: Theme, close: Icon, words: string): FrameNode {
  return frame(
    'error',
    'error message',
    [
      iconDesign(close, 21.6, theme.color('error'), { instance: true }),
      text('message', words, theme.text('ui-small-bold', 'error')),
    ],
    {
      layout: flex('row', theme.num('space.1'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    },
  );
}

/** The hint: small, soft, under the label. */
export function hint(theme: Theme, words: string): TextNode {
  return text('hint', words, theme.text('ui-small', 'text-soft'));
}

function field(theme: Theme, close: Icon, withHint: boolean, withError: boolean): FrameNode {
  return frame(
    'field',
    'Field',
    [
      text('label', 'Email', theme.text('ui-small-bold', 'text')),
      ...(withHint ? [hint(theme, 'We only write about your account')] : []),
      // Its line sits outside the board: a margin of the line's width keeps it inside the field, as in the CSS.
      {
        ...textInput(theme, 'full', withError ? 'error' : 'filled'),
        h: 'fill',
        margin: [1, 1, 1, 1],
      },
      ...(withError ? [errorMessage(theme, close, 'Enter a valid email')] : []),
    ],
    {
      h: 'fix',
      width: 320,
      layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** Field: the label on top, an optional hint under it, the control, and the error below it when there is one. */
export function fieldSet(theme: Theme, close: Icon): ComponentSet {
  const variants = ['no', 'yes'].flatMap((withHint) =>
    ['no', 'yes'].map((withError) => ({
      props: [withHint, withError],
      design: field(theme, close, withHint === 'yes', withError === 'yes'),
    })),
  );
  return { key: 'field', name: 'Field', properties: ['Hint', 'Error'], variants, width: 760 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function fieldMarkup([withHint, withError]: readonly string[]): string {
  const hintHtml =
    withHint === 'yes' ? '<span class="feitio-hint">We only write about your account</span>' : '';
  const error =
    withError === 'yes'
      ? `<span class="feitio-error-message">${iconMarkup('close')}Enter a valid email</span>`
      : '';
  const input = inputMarkup('full', withError === 'yes' ? 'error' : 'filled').replace(
    ' data-ref',
    '',
  );
  return `<div class="feitio-field" data-ref style="width: 320px"><label class="feitio-label">Email</label>${hintHtml}${input}${error}</div>`;
}

function fieldSets(kit: Kit) {
  return [fieldSet(kit.theme, kit.icon('close'))];
}

function fieldReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'field' ? fieldMarkup(props) : undefined;
}

export const fieldComponent: ComponentDefinition = {
  name: 'Field',
  sets: fieldSets,
  reference: fieldReference,
};
