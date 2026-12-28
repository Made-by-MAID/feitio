import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './focus-ring.ts';

/** Alegreya's ascent and descent per px of font size (its hhea table): where the baseline sits in a line. */
const ascent = 1.016;
const descent = 0.345;

/** How far below the top of its line box the baseline of the reading face falls. */
export function baselineOf(size: number, lineHeight: number): number {
  return (size * lineHeight - size * (ascent + descent)) / 2 + size * ascent;
}

/**
 * The word and its underline, drawn as a bar: Penpot's own underline cannot be thickened, and the
 * hover doubles it. The board ends at the bottom of the bar (0.2em under the baseline, the line's
 * thickness); the word's line box runs past it.
 */
function underlinedWord(theme: Theme, words: string, thick: boolean): FrameNode {
  const style = theme.text('body', 'accent-strong');
  const width = theme.num('border.width').value * (thick ? 2 : 1);
  const top = baselineOf(style.size, style.lineHeight) + 0.2 * style.size;
  return frame(
    'word',
    'word',
    [
      text('text', words, style),
      frame('underline', 'underline', [], {
        h: 'fill',
        v: 'fix',
        height: width,
        pinBottom: true,
        fill: theme.color('accent-strong'),
      }),
    ],
    {
      v: 'fix',
      height: top + width,
      layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
    },
  );
}

function link(theme: Theme, newTab: Icon, opensTab: boolean, state: string): FrameNode {
  const style = theme.text('body', 'accent-strong');
  const iconSize = 0.95 * style.size;
  // vertical-align: -0.1em puts the icon's foot 0.1em under the baseline.
  const iconTop = baselineOf(style.size, style.lineHeight) + 0.1 * style.size - iconSize;
  return frame(
    'link',
    'Link',
    [
      underlinedWord(
        theme,
        opensTab ? 'the time guide' : 'this week’s schedules',
        state === 'hover',
      ),
      ...(opensTab
        ? [
            {
              ...iconDesign(newTab, iconSize, theme.color('accent-strong'), { instance: true }),
              margin: [iconTop, 0, 0, 0.15 * style.size] as const,
            },
          ]
        : []),
    ],
    {
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]),
      minH: style.size * style.lineHeight,
      ...(state === 'focus' ? { fill: theme.color('surface'), ...focusRing(theme, false) } : {}),
    },
  );
}

/** Link: underlined in the orange made for text; to the same tab or, with the icon, a new one; at rest, hovered (the line doubles), focused. */
export function linkSet(theme: Theme, newTab: Icon): ComponentSet {
  const variants = ['no', 'yes'].flatMap((tab) =>
    ['default', 'hover', 'focus'].map((state) => ({
      props: [tab, state],
      design: link(theme, newTab, tab === 'yes', state),
    })),
  );
  return { key: 'link', name: 'Link', properties: ['New tab', 'State'], variants, width: 760 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const stateStyles: Record<string, string> = {
  default: '',
  hover: ' style="text-decoration-thickness: calc(var(--feitio-border-width) * 2)"',
  focus: ` style="${focusStyle}"`,
};

function linkMarkup([tab, state]: readonly string[]): string {
  const style = stateStyles[state ?? 'default'];
  const anchor =
    tab === 'yes'
      ? `<a class="feitio-link" href="#" target="_blank" rel="noopener"${style}>the time guide${iconMarkup('new-tab')}<span class="feitio-visually-hidden"> (opens in a new tab)</span></a>`
      : `<a class="feitio-link" href="#"${style}>this week’s schedules</a>`;
  // In a box as tall as its line, as the Penpot board is (an inline link alone is only its glyphs' height).
  return `<span data-ref style="display: inline-block">${anchor}</span>`;
}

function linkSets(kit: Kit) {
  return [linkSet(kit.theme, kit.icon('new-tab'))];
}

function linkReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'link' ? linkMarkup(props) : undefined;
}

export const linkComponent: ComponentDefinition = {
  name: 'Link',
  sets: linkSets,
  reference: linkReference,
};
