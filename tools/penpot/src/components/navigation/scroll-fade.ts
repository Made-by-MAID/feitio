import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, RectNode } from '../../modules/design/data/node.ts';
import { frame, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

const width = 320;
const height = 144;
/** 3rem: the fade's height. */
const fadeHeight = 48;
/** How many bands draw the gradient (the design tree has solid paints only). */
const bands = 12;
const words =
  'Every reminder that went out this week, with the time it left and who read it. The list goes on below: scroll to see the older ones, from Monday and Tuesday, and the two that failed on Wednesday night, when the server was down for an hour.';

/** The fade from nothing to the page's colour, as bands of the surface growing opaque to the bottom. */
export function fade(theme: Theme): FrameNode {
  const band = fadeHeight / bands;
  const strips: RectNode[] = Array.from({ length: bands }, (_, i) => ({
    kind: 'rect',
    key: `band-${i + 1}`,
    name: `band ${i + 1}`,
    h: 'fix',
    v: 'fix',
    width,
    height: band,
    at: { x: 0, y: i * band },
    fill: theme.color('surface'),
    opacity: Math.round(((i + 0.5) / bands) * 1000) / 1000,
  }));
  return frame('fade', 'ScrollFade', strips, {
    h: 'fix',
    v: 'fix',
    width,
    height: fadeHeight,
    at: { x: 0, y: height - fadeHeight },
  });
}

/** A box that scrolls, its text cut at the foot, with the fade over the last lines (or not, at the end). */
function box(theme: Theme, visible: boolean): FrameNode {
  return frame(
    'box',
    'ScrollFade',
    [
      text('text', words, theme.text('caption', 'text'), {
        h: 'fix',
        width,
        at: { x: 0, y: 0 },
      }),
      ...(visible ? [fade(theme)] : []),
    ],
    { h: 'fix', v: 'fix', width, height, clip: true, fill: theme.color('surface') },
  );
}

/** ScrollFade: the soft foot of a box that scrolls while there is more below; gone at the end. */
export function scrollFadeSet(theme: Theme): ComponentSet {
  const variants = ['yes', 'no'].map((visible) => ({
    props: [visible],
    design: box(theme, visible === 'yes'),
  }));
  return { key: 'scroll-fade', name: 'ScrollFade', properties: ['Visible'], variants, width: 760 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function scrollFadeMarkup([visible]: readonly string[]): string {
  const shown = visible === 'yes' ? ' data-visible' : '';
  return `<div data-ref style="position: relative; width: ${width}px; height: ${height}px; overflow: hidden; background: var(--feitio-color-surface); font: var(--feitio-font-weight-medium) var(--feitio-font-size-small) / var(--feitio-line-height-text) var(--feitio-font-ui)"><p style="margin: 0">${words}</p><span class="feitio-scroll-fade" aria-hidden="true"${shown} style="position: absolute; inset: auto 0 0 0; margin: 0"></span></div>`;
}

function scrollFadeSets(kit: Kit) {
  return [scrollFadeSet(kit.theme)];
}

function scrollFadeReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'scroll-fade' ? scrollFadeMarkup(props) : undefined;
}

export const scrollFadeComponent: ComponentDefinition = {
  name: 'ScrollFade',
  sets: scrollFadeSets,
  reference: scrollFadeReference,
};
