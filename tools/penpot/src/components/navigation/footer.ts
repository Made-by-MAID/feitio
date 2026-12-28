import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { none, restyle, rule } from './parts.ts';

const links = ['Changelog', 'MIT License', 'GitHub'];

/** Footer: the hairline on top, who made it with the years, the site-wide links; wide on one line, narrow on two. */
function footer(theme: Theme, wide: boolean, hover: boolean): FrameNode {
  const who = frame(
    'who',
    'who',
    [
      text('name', 'Feitio', restyle(theme.text('ui-small', 'text'), { weight: 800 })),
      text('years', '© 2024–2026', theme.text('ui-small', 'text-soft')),
    ],
    { layout: flex('row', theme.num('space.2'), none(), { align: 'center' }) },
  );
  const list = frame(
    'links',
    'links',
    links.map((word, i) =>
      text(`link-${i + 1}`, word, {
        ...theme.text('ui-small', hover && i === 0 ? 'text' : 'text-soft'),
        underline: true,
      }),
    ),
    { layout: flex('row', theme.num('space.4'), none(), { align: 'center' }) },
  );
  const inner = frame('inner', 'inner', [who, list], {
    h: 'fill',
    layout: wide
      ? flex('row', theme.num('space.5'), none(), { align: 'center', justify: 'space-between' })
      : flex('column', theme.num('space.3'), none()),
  });
  const body = frame('body', 'body', [inner], {
    h: 'fill',
    layout: flex('column', px(0), [
      theme.num('space.5'),
      theme.num('space.4'),
      theme.num('space.5'),
      theme.num('space.4'),
    ]),
  });
  return frame('footer', 'Footer', [rule(theme, 'line'), body], {
    h: 'fix',
    width: wide ? 760 : 360,
    layout: flex('column', px(0), none()),
  });
}

/** Footer, wide and narrow, with a link at rest or hovered (it darkens to ink). */
export function footerSet(theme: Theme): ComponentSet {
  const variants = ['wide', 'narrow'].flatMap((form) =>
    ['rest', 'hover'].map((link) => ({
      props: [form, link],
      design: footer(theme, form === 'wide', link === 'hover'),
    })),
  );
  return { key: 'footer', name: 'Footer', properties: ['Form', 'Link'], variants, width: 1200 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function footerMarkup([form, link]: readonly string[]): string {
  const items = links
    .map(
      (word, i) =>
        `<li><a href="#"${link === 'hover' && i === 0 ? ' style="color: var(--feitio-color-text)"' : ''}>${word}</a></li>`,
    )
    .join('');
  return `<footer class="feitio-footer" data-ref style="width: ${form === 'wide' ? 760 : 360}px; box-sizing: border-box"><div class="inner"><span class="who"><strong>Feitio</strong><span>© <span data-since="2024">2024–2026</span></span></span><ul>${items}</ul></div></footer>`;
}

function footerSets(kit: Kit) {
  return [footerSet(kit.theme)];
}

function footerReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'footer' ? footerMarkup(props) : undefined;
}

export const footerComponent: ComponentDefinition = {
  name: 'Footer',
  sets: footerSets,
  reference: footerReference,
};
