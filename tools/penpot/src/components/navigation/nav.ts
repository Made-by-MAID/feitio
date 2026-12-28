import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle, iconMarkup, liftStyle } from '../../modules/render/calculations/markup.ts';
import { clear, none, outlineRing, restyle } from './parts.ts';

type Place = { readonly word: string; readonly icon: string; readonly count?: string };

const groups: readonly { title: string; places: readonly Place[] }[] = [
  {
    title: 'Work',
    places: [
      { word: 'Schedules', icon: 'calendar' },
      { word: 'Tasks', icon: 'task', count: '4' },
    ],
  },
  {
    title: 'Memory',
    places: [
      { word: 'Notes', icon: 'article' },
      { word: 'Settings', icon: 'sliders' },
    ],
  },
];

/** The count at the end of a place: the number in paper colour on ink. */
function badge(theme: Theme, count: string, rail: boolean): FrameNode {
  const size = rail ? 12.8 : theme.num('font-size.small').value;
  const style = restyle(theme.text('ui-small-bold', 'surface-top'), {
    lineHeight: 1.5,
    ...(rail ? { size } : {}),
  });
  const inline = rail ? px(0.2 * size) : theme.num('space.1');
  return frame('count', 'count', [text('number', count, style)], {
    layout: flex('row', px(0), [px(0), inline, px(0), inline], { justify: 'center' }),
    minW: (rail ? 1.4 : 1.6) * size,
    fill: theme.color('text'),
    radius: corners(theme),
  });
}

/** The ink line of the current place; the others keep a line nobody sees, so nothing moves. */
function placeLine(theme: Theme, current: boolean) {
  return current
    ? { fill: theme.color('surface-top'), stroke: line(theme, theme.color('text')) }
    : { stroke: line(theme, clear()) };
}

/** A place in the list: its icon, its words, its count at the end; current on placed paper, bold. */
function place(theme: Theme, kit: Kit, key: string, p: Place, state: string): FrameNode {
  const current = state === 'current';
  const style = {
    ...theme.text(current ? 'ui-small-bold' : 'ui-small', 'text'),
    ...(state === 'hover' ? { underline: true } : {}),
  };
  const border = theme.num('border.width').value;
  const inset = theme.num('space.3');
  return frame(
    key,
    p.word,
    [
      iconDesign(kit.icon(p.icon), 17.6, theme.color('text'), { instance: true }),
      text('words', p.word, style, { h: 'fill' }),
      ...(p.count ? [badge(theme, p.count, false)] : []),
    ],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.2'), [px(0), inset, px(0), inset], { align: 'center' }),
      minH: 40 - 2 * border,
      // Room for the line, which sits outside the board: the item and its line are 40px, as in the CSS.
      margin: [border, border, border, border],
      radius: corners(theme),
      ...placeLine(theme, current),
      ...(state === 'focus' ? outlineRing(theme, border) : {}),
    },
  );
}

/** A place of the rail: the icon alone in a 40px square, the count on its corner, the words beside it on hover. */
function railPlace(theme: Theme, kit: Kit, key: string, p: Place, state: string): FrameNode {
  const border = theme.num('border.width').value;
  const side = 40 - 2 * border;
  const icon = { ...iconDesign(kit.icon(p.icon), 20, theme.color('text'), { instance: true }) };
  const children: DesignNode[] = [{ ...icon, at: { x: (side - 20) / 2, y: (side - 20) / 2 } }];
  if (p.count) {
    // The count sits on the corner, 0.35em of its own size past the line.
    const count = badge(theme, p.count, true);
    children.push({ ...count, at: { x: side - 12.8 * 1.05, y: -border - 0.35 * 12.8 } });
  }
  if (state === 'hover' || state === 'focus') {
    const gap = theme.num('space.2').value;
    children.push(
      frame('label', 'label', [text('words', p.word, theme.text('ui-small', 'text'))], {
        layout: flex('row', px(0), [
          theme.num('space.1'),
          theme.num('space.2'),
          theme.num('space.1'),
          theme.num('space.2'),
        ]),
        fill: theme.color('surface-top'),
        stroke: line(theme, theme.color('text')),
        radius: corners(theme),
        shadows: [theme.shadow('lift')],
        at: { x: side + border + gap + border, y: 6 },
      }),
    );
  }
  return frame(key, p.word, children, {
    h: 'fix',
    v: 'fix',
    width: side,
    height: side,
    margin: [border, border, border, border],
    radius: corners(theme),
    ...placeLine(theme, state === 'current'),
    ...(state === 'focus' ? outlineRing(theme, border) : {}),
  });
}

function stateOf(groupIndex: number, placeIndex: number): string {
  return groupIndex === 0 && placeIndex === 0 ? 'current' : 'rest';
}

function nav(theme: Theme, kit: Kit, collapsed: boolean): FrameNode {
  const lists = groups.map((g, gi) => {
    const items = g.places.map((p, pi) =>
      collapsed
        ? railPlace(theme, kit, `place-${pi + 1}`, p, stateOf(gi, pi))
        : place(theme, kit, `place-${pi + 1}`, p, stateOf(gi, pi)),
    );
    const list = frame('places', 'places', items, {
      ...(collapsed ? {} : { h: 'fill' as const }),
      layout: flex('column', theme.num('space.1'), none()),
    });
    const title = text('title', g.title, theme.text('ui-small-bold', 'text-soft'), {
      margin: [0, theme.num('space.3').value, 0, theme.num('space.3').value],
    });
    return collapsed
      ? { ...list, key: `group-${gi + 1}`, name: 'group' }
      : frame(`group-${gi + 1}`, 'group', [title, list], {
          h: 'fill',
          layout: flex('column', theme.num('space.2'), none()),
        });
  });
  return frame('nav', 'Nav', lists, {
    ...(collapsed ? {} : { h: 'fix' as const, width: 240 }),
    layout: flex('column', theme.num(collapsed ? 'space.3' : 'space.5'), none(), {
      align: collapsed ? 'center' : 'start',
    }),
  });
}

/** Nav: the product's places in titled groups, the current one on placed paper; or collapsed, a rail of icons. */
export function navSet(theme: Theme, kit: Kit): ComponentSet {
  const variants = ['expanded', 'collapsed'].map((form) => ({
    props: [form],
    design: nav(theme, kit, form === 'collapsed'),
  }));
  return { key: 'nav', name: 'Nav', properties: ['Form'], variants, width: 600 };
}

const tasks: Place = { word: 'Tasks', icon: 'task', count: '4' };

/** One place in each state, in the list and in the rail (where hover and focus show its words beside it). */
export function navPlaceSet(theme: Theme, kit: Kit): ComponentSet {
  const variants = ['expanded', 'collapsed'].flatMap((form) =>
    ['rest', 'hover', 'current', 'focus'].map((state) => ({
      props: [form, state],
      design:
        form === 'collapsed'
          ? railPlace(theme, kit, 'place', tasks, state)
          : frame('place', 'Nav place', [place(theme, kit, 'link', tasks, state)], {
              h: 'fix',
              width: 240,
              layout: flex('column', px(0), none()),
            }),
    })),
  );
  return {
    key: 'nav-place',
    name: 'Nav place',
    properties: ['Form', 'State'],
    variants,
    width: 1100,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function placeMarkup(p: Place, state: string): string {
  const attrs = [
    state === 'current' ? ' aria-current="page"' : '',
    state === 'hover' ? ' class="ref-hover"' : '',
    state === 'focus' ? ` style="${focusStyle}"` : '',
  ].join('');
  const count = p.count
    ? `<span class="count"><span aria-hidden="true">${p.count}</span></span>`
    : '';
  return `<li><a href="#"${attrs}>${iconMarkup(p.icon)}<span class="text">${p.word}</span>${count}</a></li>`;
}

/** What hover turns on, as a class: the underline, and in the rail the words beside the icon. */
const hoverStyle = `<style>.feitio-nav a.ref-hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 0.2em } .feitio-nav[data-collapsed] a.ref-hover > .text, .feitio-nav[data-collapsed] a[style] > .text { clip-path: none; ${liftStyle} }</style>`;

function navMarkup([form]: readonly string[]): string {
  const collapsed = form === 'collapsed';
  const html = groups
    .map(
      (g, gi) =>
        `<div class="group"><p class="group-title">${g.title}</p><ul>${g.places.map((p, pi) => placeMarkup(p, stateOf(gi, pi))).join('')}</ul></div>`,
    )
    .join('');
  return `<nav class="feitio-nav" data-ref${collapsed ? ' data-collapsed style="display: inline-grid"' : ' style="width: 240px"'}>${html}</nav>`;
}

function navPlaceMarkup([form, state = 'rest']: readonly string[]): string {
  const collapsed = form === 'collapsed';
  const li = placeMarkup(tasks, state).replace('<a href="#"', '<a href="#" data-ref');
  return `${hoverStyle}<nav class="feitio-nav"${collapsed ? ' data-collapsed style="display: inline-grid"' : ' style="width: 240px"'}><div class="group"><ul>${li}</ul></div></nav>`;
}

function navSets(kit: Kit) {
  return [navSet(kit.theme, kit), navPlaceSet(kit.theme, kit)];
}

function navReference(setKey: string, props: readonly string[]): string | undefined {
  if (setKey === 'nav') return navMarkup(props);
  return setKey === 'nav-place' ? navPlaceMarkup(props) : undefined;
}

export const navComponent: ComponentDefinition = {
  name: 'Nav',
  sets: navSets,
  reference: navReference,
};
