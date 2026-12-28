import type { DesignNode, FrameNode } from '../../design/data/node.ts';
import type { ComponentSet } from '../data/component-set.ts';
import type { Icon } from '../data/icon.ts';
import { flex, frame, px, text } from './build.ts';
import { iconDesign } from './icon-design.ts';
import type { Theme } from './make-theme.ts';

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
    { props: ['2'], design: crumbs(theme, chevron, ['Início'], 'Projetos') },
    { props: ['3'], design: crumbs(theme, chevron, ['Início', 'Projetos'], 'Feitio') },
  ];
  return { key: 'breadcrumbs', name: 'Breadcrumbs', properties: ['Levels'], variants, width: 760 };
}
