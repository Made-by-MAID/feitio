import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { none, outlineRing } from './parts.ts';

function linkStyle(theme: Theme) {
  return { ...theme.text('ui-small', 'accent-strong'), underline: true };
}

/** A link's words, in the focus ring when the keyboard is on it. */
function link(theme: Theme, word: string, focused: boolean, icon?: DesignNode): FrameNode {
  return frame('link', 'link', [...(icon ? [icon] : []), text('word', word, linkStyle(theme))], {
    layout: flex('row', theme.num('space.1'), none(), { align: 'center' }),
    ...(focused ? outlineRing(theme) : {}),
  });
}

function item(
  theme: Theme,
  chevron: Icon,
  key: string,
  first: boolean,
  word: DesignNode,
): FrameNode {
  const sep = first
    ? []
    : [iconDesign(chevron, 12.8, theme.color('text-soft'), { key: 'sep', instance: true })];
  return frame(key, key, [...sep, word], {
    layout: flex('row', theme.num('space.2'), none(), { align: 'center' }),
  });
}

function crumbs(
  theme: Theme,
  chevron: Icon,
  links: readonly string[],
  current: string,
  focused: boolean,
): FrameNode {
  return frame(
    'breadcrumbs',
    'Breadcrumbs',
    [
      ...links.map((word, i) =>
        item(theme, chevron, `item-${i + 1}`, i === 0, link(theme, word, focused && i === 0)),
      ),
      item(
        theme,
        chevron,
        'current',
        false,
        text('page', current, theme.text('ui-small', 'text-soft')),
      ),
    ],
    {
      layout: flex('row', theme.num('space.2'), none(), {
        align: 'center',
        crossGap: theme.num('space.1'),
      }),
    },
  );
}

/** On a phone: only the level above, a link with the arrow turned back. */
function back(theme: Theme, left: Icon, focused: boolean): FrameNode {
  const arrow = iconDesign(left, 14.4, theme.color('accent-strong'), { instance: true });
  return frame('breadcrumbs', 'Breadcrumbs', [link(theme, 'Projects', focused, arrow)], {
    layout: flex('row', theme.num('space.2'), none(), { align: 'center' }),
  });
}

function crumbsOf(theme: Theme, chevron: Icon, left: Icon, levels: string, focused: boolean) {
  if (levels === 'back') return back(theme, left, focused);
  return levels === '3'
    ? crumbs(theme, chevron, ['Home', 'Projects'], 'Feitio', focused)
    : crumbs(theme, chevron, ['Home'], 'Projects', focused);
}

/**
 * Breadcrumbs: the way down to this page, the current one last and not a link; two or three levels, or
 * on a phone only the level above with the back arrow; at rest or with the keyboard on the first link.
 */
export function breadcrumbsSet(theme: Theme, chevron: Icon, left: Icon): ComponentSet {
  const variants = ['2', '3', 'back'].flatMap((levels) =>
    ['default', 'focus'].map((state) => ({
      props: [levels, state],
      design: crumbsOf(theme, chevron, left, levels, state === 'focus'),
    })),
  );
  return {
    key: 'breadcrumbs',
    name: 'Breadcrumbs',
    properties: ['Levels', 'State'],
    variants,
    width: 760,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function breadcrumbsMarkup([levels, state]: readonly string[]): string {
  const focus = state === 'focus' ? ` style="${focusStyle}"` : '';
  if (levels === 'back') {
    return `<nav class="feitio-breadcrumbs" data-ref style="display: inline-block"><ol><li class="back"><a href="#"${focus}>${iconMarkup('chevron-right')}<span>Projects</span></a></li></ol></nav>`;
  }
  const [links, current] =
    levels === '3' ? [['Home', 'Projects'], 'Feitio'] : [['Home'], 'Projects'];
  const sep = `<span class="sep" aria-hidden="true">${iconMarkup('chevron-right')}</span>`;
  const items = links
    .map((word, i) => `<li>${i > 0 ? sep : ''}<a href="#"${i === 0 ? focus : ''}>${word}</a></li>`)
    .join('');
  return `<nav class="feitio-breadcrumbs" data-ref style="display: inline-block"><ol>${items}<li>${sep}<span aria-current="page">${current}</span></li></ol></nav>`;
}

function breadcrumbsSets(kit: Kit) {
  return [breadcrumbsSet(kit.theme, kit.icon('chevron-right'), kit.icon('chevron-left'))];
}

function breadcrumbsReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'breadcrumbs' ? breadcrumbsMarkup(props) : undefined;
}

export const breadcrumbsComponent: ComponentDefinition = {
  name: 'Breadcrumbs',
  sets: breadcrumbsSets,
  reference: breadcrumbsReference,
};
