import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

const width = 480;
const title = 'Weekly backup';
const sentence = 'Runs every Sunday at two in the morning and keeps the last eight copies.';

/** Raised paper with the hand-cut corners, space.5 above and below and space.4 at the sides; here a title and a sentence in a Stack of gap 2. */
function block(theme: Theme): FrameNode {
  const block = theme.num('space.5');
  const inline = theme.num('space.4');
  return frame(
    'block',
    'Block',
    [
      text('title', title, theme.text('h3', 'text'), { h: 'fill' }),
      text('sentence', sentence, theme.text('body', 'text'), { h: 'fill' }),
    ],
    {
      h: 'fix',
      width,
      layout: flex('column', theme.num('space.2'), [block, inline, block, inline]),
      fill: theme.color('surface-raised'),
      radius: corners(theme),
    },
  );
}

/** Block: a part of the page on its own paper, with a start and an end (a form, a summary, a table and its filter). */
export function blockSet(theme: Theme): ComponentSet {
  return {
    key: 'block',
    name: 'Block',
    properties: ['Content'],
    variants: [{ props: ['title-and-text'], design: block(theme) }],
    width: 600,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function blockMarkup(): string {
  return `<section class="feitio-block" data-ref style="width: ${width}px"><div class="feitio-stack" data-gap="2"><h3>${title}</h3><p class="feitio-text">${sentence}</p></div></section>`;
}

function blockSets(kit: Kit) {
  return [blockSet(kit.theme)];
}

function blockReference(setKey: string): string | undefined {
  return setKey === 'block' ? blockMarkup() : undefined;
}

export const blockComponent: ComponentDefinition = {
  name: 'Block',
  sets: blockSets,
  reference: blockReference,
};
