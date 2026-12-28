import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { none, outlineRing } from './parts.ts';

/**
 * One section of the index: a column as wide as 0.9em for the arrow (seen only on the current one), then
 * the words, soft at rest, in ink and bold when current, in ink and underlined on hover.
 */
function entry(theme: Theme, arrow: Icon, key: string, word: string, state: string): FrameNode {
  const current = state === 'current';
  const inked = current || state === 'hover';
  const style = {
    ...theme.text(current ? 'tag' : 'tag-medium', inked ? 'text' : 'text-soft'),
    ...(state === 'hover' ? { underline: true } : {}),
  };
  const column = frame(
    'arrow',
    'arrow',
    [
      {
        ...iconDesign(arrow, 12.8, theme.color('text'), { instance: true }),
        opacity: current ? 1 : 0,
      },
    ],
    {
      h: 'fix',
      width: 14.4,
      layout: flex('row', px(0), none(), { align: 'center' }),
    },
  );
  return frame(key, word, [column, text('words', word, style)], {
    h: 'fill',
    layout: flex('row', theme.num('space.1'), [px(2.4), px(0), px(2.4), px(0)], {
      align: 'center',
    }),
    ...(state === 'focus' ? outlineRing(theme) : {}),
  });
}

function list(key: string, children: FrameNode[], theme: Theme, nested: boolean): FrameNode {
  return frame(key, key, children, {
    h: 'fill',
    layout: flex(
      'column',
      theme.num('space.1'),
      nested ? [theme.num('space.1'), px(0), px(0), theme.num('space.3')] : none(),
    ),
  });
}

function anchor(theme: Theme, arrow: Icon): FrameNode {
  const sub = list(
    'sub',
    [
      entry(theme, arrow, 'phone', 'On a phone', 'rest'),
      entry(theme, arrow, 'states', 'States', 'rest'),
    ],
    theme,
    true,
  );
  const examples = frame(
    'examples',
    'Examples',
    [entry(theme, arrow, 'link', 'Examples', 'rest'), sub],
    { h: 'fill', layout: flex('column', px(0), none()) },
  );
  return frame(
    'anchor',
    'Anchor',
    [
      text('title', 'On this page', theme.text('ui-small-bold', 'text'), {
        margin: [0, 0, theme.num('space.2').value, 0],
      }),
      list(
        'sections',
        [
          entry(theme, arrow, 'when', 'When to use', 'current'),
          examples,
          entry(theme, arrow, 'props', 'Props', 'rest'),
        ],
        theme,
        false,
      ),
    ],
    { h: 'fix', width: 240, layout: flex('column', px(0), none()) },
  );
}

/** Anchor: the page's index, the current section in ink and bold with the arrow, subsections one step in. */
export function anchorSet(theme: Theme, arrow: Icon): ComponentSet {
  return {
    key: 'anchor',
    name: 'Anchor',
    properties: ['Form'],
    variants: [{ props: ['index'], design: anchor(theme, arrow) }],
    width: 400,
  };
}

/** One section of the index in each state: at rest, hovered, current, with the keyboard on it. */
export function anchorItemSet(theme: Theme, arrow: Icon): ComponentSet {
  const variants = ['rest', 'hover', 'current', 'focus'].map((state) => ({
    props: [state],
    design: frame('section', 'Anchor section', [entry(theme, arrow, 'link', 'Examples', state)], {
      h: 'fix',
      width: 200,
      layout: flex('column', px(0), none()),
    }),
  }));
  return {
    key: 'anchor-section',
    name: 'Anchor section',
    properties: ['State'],
    variants,
    width: 900,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function linkMarkup(word: string, state: string): string {
  const attrs = [
    state === 'current' ? ' aria-current="location"' : '',
    state === 'hover'
      ? ' style="color: var(--feitio-color-text); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.2em"'
      : '',
    state === 'focus' ? ` style="${focusStyle}"` : '',
  ].join('');
  return `<a href="#"${attrs}>${iconMarkup('chevron-right')}${word}</a>`;
}

function anchorMarkup(): string {
  return `<nav class="feitio-anchor" data-ref style="width: 240px"><p class="title">On this page</p><ul><li>${linkMarkup('When to use', 'current')}</li><li>${linkMarkup('Examples', 'rest')}<ul><li>${linkMarkup('On a phone', 'rest')}</li><li>${linkMarkup('States', 'rest')}</li></ul></li><li>${linkMarkup('Props', 'rest')}</li></ul></nav>`;
}

function sectionMarkup([state = 'rest']: readonly string[]): string {
  return `<nav class="feitio-anchor" data-ref style="width: 200px"><ul><li>${linkMarkup('Examples', state)}</li></ul></nav>`;
}

function anchorSets(kit: Kit) {
  const arrow = kit.icon('chevron-right');
  return [anchorSet(kit.theme, arrow), anchorItemSet(kit.theme, arrow)];
}

function anchorReference(setKey: string, props: readonly string[]): string | undefined {
  if (setKey === 'anchor') return anchorMarkup();
  return setKey === 'anchor-section' ? sectionMarkup(props) : undefined;
}

export const anchorComponent: ComponentDefinition = {
  name: 'Anchor',
  sets: anchorSets,
  reference: anchorReference,
};
