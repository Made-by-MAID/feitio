import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';

function crumbs(theme: Theme, chevron: Icon, links: readonly string[], current: string): FrameNode {
  const item = (key: string, first: boolean, word: DesignNode): FrameNode =>
    frame(
      key,
      key,
      [
        ...(first
          ? []
          : [iconDesign(chevron, 12.8, theme.color('text-soft'), { key: 'sep', instance: true })]),
        word,
      ],
      {
        layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], {
          align: 'center',
        }),
      },
    );
  const linkStyle = { ...theme.text('ui-small', 'accent-strong'), underline: true };
  return frame(
    'breadcrumbs',
    'Breadcrumbs',
    [
      ...links.map((word, i) => item(`item-${i + 1}`, i === 0, text('link', word, linkStyle))),
      item('current', false, text('page', current, theme.text('ui-small', 'text-soft'))),
    ],
    {
      layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        crossGap: theme.num('space.1'),
      }),
    },
  );
}

/** Breadcrumbs: the way down to this page, the current one last and not a link; two or three levels. */
export function breadcrumbsSet(theme: Theme, chevron: Icon): ComponentSet {
  const variants = [
    { props: ['2'], design: crumbs(theme, chevron, ['Home'], 'Projects') },
    { props: ['3'], design: crumbs(theme, chevron, ['Home', 'Projects'], 'Feitio') },
  ];
  return { key: 'breadcrumbs', name: 'Breadcrumbs', properties: ['Levels'], variants, width: 760 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function breadcrumbsMarkup([levels]: readonly string[]): string {
  const [links, current] =
    levels === '3' ? [['Home', 'Projects'], 'Feitio'] : [['Home'], 'Projects'];
  const sep = `<span class="sep" aria-hidden="true">${iconMarkup('chevron-right')}</span>`;
  const items = links
    .map((word, i) => `<li>${i > 0 ? sep : ''}<a href="#">${word}</a></li>`)
    .join('');
  return `<nav class="feitio-breadcrumbs" data-ref style="display: inline-block"><ol>${items}<li>${sep}<span aria-current="page">${current}</span></li></ol></nav>`;
}

function breadcrumbsSets(kit: Kit) {
  return [breadcrumbsSet(kit.theme, kit.icon('chevron-right'))];
}

function breadcrumbsReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'breadcrumbs' ? breadcrumbsMarkup(props) : undefined;
}

export const breadcrumbsComponent: ComponentDefinition = {
  name: 'Breadcrumbs',
  sets: breadcrumbsSets,
  reference: breadcrumbsReference,
};
