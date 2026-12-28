import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

const paragraph =
  'The backup runs every Sunday at two in the morning and keeps the last eight copies. If one fails, you get an email with what went wrong and how to run it again by hand.';

/** In a narrow column, and at its measure: Text never grows past measure.reading (46rem). */
function widthOf(theme: Theme, width: string): number {
  return width === 'measure' ? theme.num('measure.reading').value : 400;
}

function paragraphDesign(theme: Theme, width: string): FrameNode {
  return frame(
    'text',
    'Text',
    [text('paragraph', paragraph, theme.text('body', 'text'), { h: 'fill' })],
    {
      h: 'fix',
      width: widthOf(theme, width),
      layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** Text: reading text in the serif, at the body size with room between lines; in a column, or at its widest (the reading measure). */
export function textSet(theme: Theme): ComponentSet {
  const variants = ['column', 'measure'].map((width) => ({
    props: [width],
    design: paragraphDesign(theme, width),
  }));
  return { key: 'text', name: 'Text', properties: ['Width'], variants, width: 1240 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function textMarkup([width]: readonly string[]): string {
  const style = width === 'measure' ? 'width: 100vw' : 'width: 400px';
  return `<p class="feitio-text" data-ref style="${style}">${paragraph}</p>`;
}

function textSets(kit: Kit) {
  return [textSet(kit.theme)];
}

function textReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'text' ? textMarkup(props) : undefined;
}

export const textComponent: ComponentDefinition = {
  name: 'Text',
  sets: textSets,
  reference: textReference,
};
