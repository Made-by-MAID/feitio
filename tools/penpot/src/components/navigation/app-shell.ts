import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { brand } from './header.ts';
import { navSet } from './nav.ts';
import { button, none, restyle, rule } from './parts.ts';

/** A wide screen (the navigation a column from 64rem) and a phone; the wide one as tall as a 600px window. */
const wideWidth = 1024;
const wideHeight = 600;
const narrowWidth = 360;
const lede = 'Every reminder that goes out this week, with the time it leaves and who it is for.';

/** A vertical hairline: the navigation column's CSS border on its inline end. */
function upright(theme: Theme): FrameNode {
  return frame('column-rule', 'column-rule', [], {
    h: 'fix',
    v: 'fill',
    width: theme.num('border.width').value,
    fill: theme.color('line'),
  });
}

/**
 * The main area: the screen's own content, and at its end the BackToTop, hidden near the top (its place kept,
 * as the CSS keeps it: sticky, hidden, with its margins).
 */
function main(theme: Theme, kit: Kit, wide: boolean): FrameNode {
  const inset = theme.num(wide ? 'space.5' : 'space.4');
  const gap = theme.num('space.3').value;
  const top = {
    ...button(theme, {
      key: 'back-to-top',
      word: 'Top',
      icon: kit.icon('chevron-up'),
      lifted: true,
    }),
    name: 'BackToTop',
    opacity: 0,
    alignSelf: 'end' as const,
    margin: [gap + 1, gap + 1, gap + 1, gap + 1] as const,
  };
  const children: DesignNode[] = [
    text('title', 'Schedules', theme.text('h2', 'text'), { h: 'fill' }),
    // The shell's face is the UI one: body size, the reading line height.
    text('lede', lede, restyle(theme.text('ui-body', 'text'), { lineHeight: 1.6 }), {
      h: 'fill',
      margin: [theme.num('space.4').value, 0, 0, 0],
    }),
    top,
  ];
  return frame('main', 'main', children, {
    h: 'fill',
    ...(wide ? { v: 'fill' as const } : {}),
    layout: flex('column', px(0), [inset, inset, inset, inset]),
  });
}

/** The navigation column of a wide screen: the Nav, and at its foot who is in and the way out. */
function column(theme: Theme, kit: Kit): FrameNode {
  const nav = { ...(navSet(theme, kit).variants[0]?.design as FrameNode), h: 'fill' as const };
  const body = frame('body', 'drawer-body', [nav], {
    h: 'fill',
    v: 'fill',
    layout: flex('column', px(0), [
      theme.num('space.4'),
      theme.num('space.3'),
      theme.num('space.4'),
      theme.num('space.3'),
    ]),
  });
  const inset = theme.num('space.3');
  const footer = frame(
    'footer',
    'nav-footer',
    [
      text('who', 'Ana Lima', theme.text('ui-small', 'text-soft')),
      text('out', 'Sign out', { ...theme.text('ui-small', 'accent-strong'), underline: true }),
    ],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.3'), [inset, inset, inset, inset], {
        align: 'center',
        justify: 'space-between',
      }),
    },
  );
  const stack = frame('stack', 'stack', [body, rule(theme, 'line', 'footer-rule'), footer], {
    h: 'fill',
    v: 'fill',
    layout: flex('column', px(0), none()),
  });
  return frame('nav', 'navigation', [stack, upright(theme)], {
    h: 'fix',
    v: 'fill',
    width: 240,
    layout: flex('row', px(0), none()),
  });
}

function header(theme: Theme, kit: Kit, wide: boolean): FrameNode[] {
  const block = theme.num(wide ? 'space.3' : 'space.2');
  const inline = theme.num(wide ? 'space.5' : 'space.3');
  const menu = button(theme, {
    key: 'menu',
    word: 'Menu',
    icon: kit.icon('menu'),
    iconAfter: true,
  });
  const row = frame(
    'header',
    'header',
    [
      brand(theme, 'Memory'),
      ...(wide
        ? []
        : [
            frame('push', 'push', [], { h: 'fill', v: 'fix', height: 1 }),
            { ...menu, margin: [1, 1, 1, 1] as const },
          ]),
    ],
    {
      h: 'fill',
      layout: flex(
        'row',
        theme.num('space.3'),
        wide
          ? [block, inline, block, inline]
          : [px(block.value - 1), px(inline.value - 1), px(block.value - 1), inline],
        { align: 'center' },
      ),
    },
  );
  return [row, rule(theme, 'text', 'header-rule')];
}

function shell(theme: Theme, kit: Kit, wide: boolean): FrameNode {
  const body = wide
    ? [
        frame('regions', 'regions', [column(theme, kit), main(theme, kit, true)], {
          h: 'fill',
          v: 'fill',
          layout: flex('row', px(0), none()),
        }),
      ]
    : [main(theme, kit, false)];
  return frame('app', 'AppShell', [...header(theme, kit, wide), ...body], {
    h: 'fix',
    width: wide ? wideWidth : narrowWidth,
    ...(wide ? { v: 'fix' as const, height: wideHeight } : {}),
    layout: flex('column', px(0), none()),
    fill: theme.color('surface'),
  });
}

/**
 * AppShell: the regions of a product. Wide, the header over the navigation column (the Nav, who is in, the
 * way out) and the main area; on a phone, the header with the Menu (the navigation is a Drawer) over the
 * main area. Near the top, the BackToTop keeps its place, hidden.
 */
export function appShellSet(theme: Theme, kit: Kit): ComponentSet {
  const variants = ['wide', 'narrow'].map((form) => ({
    props: [form],
    design: shell(theme, kit, form === 'wide'),
  }));
  return { key: 'app-shell', name: 'AppShell', properties: ['Form'], variants, width: 1500 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function navMarkup(): string {
  const groups = [
    [
      'Work',
      [
        ['Schedules', 'calendar', true],
        ['Tasks', 'task', false],
      ],
    ],
    [
      'Memory',
      [
        ['Notes', 'article', false],
        ['Settings', 'sliders', false],
      ],
    ],
  ] as const;
  const html = groups
    .map(
      ([title, places]) =>
        `<div class="group"><p class="group-title">${title}</p><ul>${places
          .map(
            ([word, icon, current]) =>
              `<li><a href="#"${current ? ' aria-current="page"' : ''}>${iconMarkup(icon)}<span class="text">${word}</span>${word === 'Tasks' ? '<span class="count"><span aria-hidden="true">4</span></span>' : ''}</a></li>`,
          )
          .join('')}</ul></div>`,
    )
    .join('');
  return `<nav class="feitio-nav">${html}</nav>`;
}

function appShellMarkup([form]: readonly string[]): string {
  const wide = form === 'wide';
  const size = wide ? `width: ${wideWidth}px` : `width: ${narrowWidth}px`;
  return `<div class="feitio-app-frame" style="${size}"><div class="feitio-app" data-ref style="--feitio-app-min: ${wideHeight}px"><header class="feitio-app-header"><a class="brand" href="#">Memory</a><button type="button" class="feitio-button menu" data-size="small">Menu${iconMarkup('menu')}</button></header><nav class="feitio-drawer feitio-app-nav" popover><div class="drawer-header"><h2>Menu</h2></div><div class="drawer-body">${navMarkup()}</div><div class="drawer-footer nav-footer"><span class="who">Ana Lima</span><a class="feitio-link" href="#">Sign out</a></div></nav><div class="feitio-app-main"><h2>Schedules</h2><p>${lede}</p><a class="feitio-button feitio-back-to-top" data-size="small" href="#">${iconMarkup('chevron-down')}Top</a></div></div></div>`;
}

function appShellSets(kit: Kit) {
  return [appShellSet(kit.theme, kit)];
}

function appShellReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'app-shell' ? appShellMarkup(props) : undefined;
}

export const appShellComponent: ComponentDefinition = {
  name: 'AppShell',
  sets: appShellSets,
  reference: appShellReference,
};
