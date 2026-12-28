import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './samples.ts';

/** The link as the keyboard finds it: lifted into sight on top paper, with the focus ring. At rest it waits above the page, out of sight. */
function skipLink(theme: Theme): FrameNode {
  const block = theme.num('space.2');
  const inline = theme.num('space.3');
  return frame(
    'skip-link',
    'SkipLink',
    // A link: underlined, as the browser draws it.
    [text('label', 'Skip to content', { ...theme.text('ui-small-bold', 'text'), underline: true })],
    {
      layout: flex('row', { value: 0 }, [block, inline, block, inline], { align: 'center' }),
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
      ...focusRing(theme),
    },
  );
}

/** SkipLink: the page's first link; it shows only when the keyboard's focus reaches it, so its one visible state is focused. */
export function skipLinkSet(theme: Theme): ComponentSet {
  return {
    key: 'skip-link',
    name: 'SkipLink',
    properties: ['State'],
    variants: [{ props: ['focus'], design: skipLink(theme) }],
    width: 400,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function skipLinkMarkup(): string {
  // Focused, it comes back into sight; drawn in the flow here so the sample can be shot.
  return `<a class="feitio-skip-link" data-ref href="#content" style="position: static; display: inline-block; translate: 0 0; ${focusStyle}">Skip to content</a>`;
}

function skipLinkSets(kit: Kit) {
  return [skipLinkSet(kit.theme)];
}

function skipLinkReference(setKey: string): string | undefined {
  return setKey === 'skip-link' ? skipLinkMarkup() : undefined;
}

export const skipLinkComponent: ComponentDefinition = {
  name: 'SkipLink',
  sets: skipLinkSets,
  reference: skipLinkReference,
};
