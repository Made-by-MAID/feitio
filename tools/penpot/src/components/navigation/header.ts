import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { button, clear, none, outlineRing, restyle, rule } from './parts.ts';

const areas = ['Design', 'Development', 'Components', 'Resources'];

/** The brand: the name in the heading size, bold, the line as tall as the font's own. */
export function brand(theme: Theme, word: string): FrameNode {
  return frame(
    'brand',
    'brand',
    [text('name', word, restyle(theme.text('h3', 'text'), { lineHeight: 1.2 }))],
    {
      layout: flex('row', theme.num('space.2'), none(), { align: 'center' }),
    },
  );
}

/** A big area: bold small words, a line nobody sees at rest, placed paper with an ink line when current. */
function area(theme: Theme, key: string, word: string, state: string): FrameNode {
  const border = theme.num('border.width').value;
  const current = state === 'current';
  const inset = theme.num('space.2');
  return frame(
    key,
    word,
    [
      text('words', word, {
        ...theme.text('ui-small-bold', 'text'),
        ...(state === 'hover' ? { underline: true } : {}),
      }),
    ],
    {
      layout: flex('row', px(0), [px(0), inset, px(0), inset], { align: 'center' }),
      minH: theme.num('control.min-size-small').value - 2 * border,
      margin: [border, border, border, border],
      radius: corners(theme),
      ...(current
        ? { fill: theme.color('surface-top'), stroke: line(theme, theme.color('text')) }
        : { stroke: line(theme, clear()) }),
      ...(state === 'focus' ? outlineRing(theme, border) : {}),
    },
  );
}

function header(theme: Theme, kit: Kit, wide: boolean): FrameNode {
  const tools: DesignNode[] = [
    button(theme, { key: 'search', word: 'Search', icon: kit.icon('search') }),
    ...(wide
      ? []
      : [button(theme, { key: 'menu', word: 'Menu', icon: kit.icon('menu'), iconAfter: true })]),
  ];
  const nav = frame(
    'areas',
    'areas',
    areas.map((word, i) => area(theme, `area-${i + 1}`, word, i === 2 ? 'current' : 'rest')),
    { layout: flex('row', px(theme.num('space.1').value - 2), none(), { align: 'center' }) },
  );
  const row = frame(
    'row',
    'row',
    [
      brand(theme, 'Feitio'),
      ...(wide ? [nav] : []),
      frame('push', 'push', [], { h: 'fill', v: 'fix', height: 1 }),
      // The buttons' lines sit outside their boards: the row keeps room for them.
      frame('tools', 'tools', tools, {
        layout: flex('row', theme.num('space.2'), [px(1), px(0), px(1), px(0)], {
          align: 'center',
        }),
      }),
    ],
    {
      h: 'fill',
      layout: flex(
        'row',
        theme.num('space.3'),
        [theme.num('space.2'), theme.num('space.3'), theme.num('space.2'), theme.num('space.3')],
        { align: 'center' },
      ),
    },
  );
  return frame('header', 'Header', [row, rule(theme, 'text')], {
    h: 'fix',
    width: wide ? 760 : 360,
    layout: flex('column', px(0), none()),
    fill: theme.color('surface'),
  });
}

/** Header: the brand, the big areas (the current on placed paper) and the tools; narrow, the Menu instead of the areas. */
export function headerSet(theme: Theme, kit: Kit): ComponentSet {
  const variants = ['wide', 'narrow'].map((form) => ({
    props: [form],
    design: header(theme, kit, form === 'wide'),
  }));
  return { key: 'header', name: 'Header', properties: ['Form'], variants, width: 1200 };
}

/** One area in each state: at rest, hovered (underlined), current, focused. */
export function headerAreaSet(theme: Theme): ComponentSet {
  const variants = ['rest', 'hover', 'current', 'focus'].map((state) => ({
    props: [state],
    design: { ...area(theme, 'area', 'Components', state), margin: undefined, name: 'Header area' },
  }));
  return { key: 'header-area', name: 'Header area', properties: ['State'], variants, width: 800 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function areaMarkup(word: string, state: string, ref = ''): string {
  const attrs = [
    state === 'current' ? ' aria-current="true"' : '',
    state === 'hover' ? ' style="text-decoration: underline; text-underline-offset: 0.2em"' : '',
    state === 'focus' ? ` style="${focusStyle}"` : '',
  ].join('');
  return `<a href="#"${ref}${attrs}>${word}</a>`;
}

function headerMarkup([form]: readonly string[]): string {
  const wide = form === 'wide';
  const links = areas.map((w, i) => areaMarkup(w, i === 2 ? 'current' : 'rest')).join('');
  return `<div class="feitio-header-wrap" style="width: ${wide ? 760 : 360}px"><header class="feitio-header" data-ref><a class="brand" href="#">Feitio</a><nav class="areas">${links}</nav><div class="tools"><button type="button" class="feitio-button" data-size="small">${iconMarkup('search')}Search</button><button type="button" class="feitio-button menu" data-size="small">Menu${iconMarkup('menu')}</button></div></header></div>`;
}

function headerAreaMarkup([state = 'rest']: readonly string[]): string {
  return `<div class="feitio-header-wrap" style="width: 760px"><header class="feitio-header"><nav class="areas">${areaMarkup('Components', state, ' data-ref')}</nav></header></div>`;
}

function headerSets(kit: Kit) {
  return [headerSet(kit.theme, kit), headerAreaSet(kit.theme)];
}

function headerReference(setKey: string, props: readonly string[]): string | undefined {
  if (setKey === 'header') return headerMarkup(props);
  return setKey === 'header-area' ? headerAreaMarkup(props) : undefined;
}

export const headerComponent: ComponentDefinition = {
  name: 'Header',
  sets: headerSets,
  reference: headerReference,
};
