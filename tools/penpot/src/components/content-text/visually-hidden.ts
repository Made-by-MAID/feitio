import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

const words = 'Edit weekly backup';

/**
 * As Feitio draws it: a 1×1 box that clips everything inside, so nothing shows. The words are there for
 * screen readers (and for whoever opens the layer), invisible as the CSS's clip-path makes them.
 */
function rendered(theme: Theme): FrameNode {
  return frame(
    'visually-hidden',
    'VisuallyHidden (invisible: 1×1, clipped)',
    [text('words', words, theme.text('ui-body', 'text'), { opacity: 0 })],
    { h: 'fix', v: 'fix', width: 1, height: 1, clip: true },
  );
}

/** The same, explained for the designer: a dashed note that is never drawn on the page. */
function annotated(theme: Theme): FrameNode {
  const inset = theme.num('space.3');
  return frame(
    'visually-hidden',
    'VisuallyHidden (annotation, not drawn)',
    [
      text(
        'kind',
        'VisuallyHidden · invisible on screen',
        theme.text('ui-small-bold', 'text-soft'),
      ),
      text('words', `“${words}”`, theme.text('ui-body', 'text')),
      text(
        'why',
        'A 1×1 px box, clipped: screen readers read these words, nobody sees them. It completes what the eye gets from position (an “Edit” button in a table row).',
        theme.text('caption', 'text-soft'),
        { h: 'fill' },
      ),
    ],
    {
      h: 'fix',
      width: 318,
      layout: flex('column', theme.num('space.1'), [inset, inset, inset, inset]),
      stroke: line(theme, theme.color('text-soft'), 'dashed'),
      radius: corners(theme),
    },
  );
}

/** VisuallyHidden: text for screen readers only. Rendered, it is a 1×1 board that shows nothing; the annotation says what it holds. */
export function visuallyHiddenSet(theme: Theme): ComponentSet {
  return {
    key: 'visually-hidden',
    name: 'VisuallyHidden',
    properties: ['View'],
    variants: [
      { props: ['rendered'], design: rendered(theme) },
      { props: ['annotated'], design: annotated(theme) },
    ],
    width: 480,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS. The annotation has none.

function visuallyHiddenMarkup([view]: readonly string[]): string | undefined {
  return view === 'rendered'
    ? `<span class="feitio-visually-hidden" data-ref>${words}</span>`
    : undefined;
}

function visuallyHiddenSets(kit: Kit) {
  return [visuallyHiddenSet(kit.theme)];
}

function visuallyHiddenReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'visually-hidden' ? visuallyHiddenMarkup(props) : undefined;
}

export const visuallyHiddenComponent: ComponentDefinition = {
  name: 'VisuallyHidden',
  sets: visuallyHiddenSets,
  reference: visuallyHiddenReference,
};
