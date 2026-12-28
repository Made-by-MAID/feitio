import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';

/** An item of the list: plain (an action with its icon), current (a link with the check, bold) or danger. */
type Item = { readonly kind: string; readonly words: string; readonly icon: string };

const kinds: Record<string, Item> = {
  action: { kind: 'action', words: 'Edit', icon: 'edit' },
  current: { kind: 'current', words: 'Profile', icon: 'check' },
  danger: { kind: 'danger', words: 'Delete', icon: 'trash' },
};

/** The items of the open menu: the actions of a row, the one that deletes last. */
const rowActions: readonly Item[] = [
  kinds.action as Item,
  { kind: 'action', words: 'Duplicate', icon: 'copy' },
  kinds.danger as Item,
];

/** The list's least width (11rem, its line included) less its line and its padding: an item's width. */
function itemWidth(theme: Theme): number {
  return 176 - 2 * theme.num('border.width').value - 2 * theme.num('space.1').value;
}

/**
 * An item: the icon in a column of 1.2em, the words after it, on one line. Hovered or focused, it is
 * paper with the ink line (the error colour's for danger); at rest its line is transparent.
 */
function menuItem(theme: Theme, icon: Icon, item: Item, hovered: boolean): FrameNode {
  const ink = item.kind === 'danger' ? 'error' : 'text';
  const style = theme.text(item.kind === 'current' ? 'ui-small-bold' : 'ui-small', ink);
  const border = theme.num('border.width').value;
  const glyph = {
    ...iconDesign(icon, style.size, theme.color(ink), { instance: true }),
    margin: [0, 0.2 * style.size, 0, 0] as const,
  };
  return frame(
    `item-${item.words.toLowerCase()}`,
    item.words,
    [glyph, text('words', item.words, style)],
    {
      h: 'fill',
      layout: flex(
        'row',
        theme.num('space.2'),
        [px(0), theme.num('space.3'), px(0), theme.num('space.2')],
        { align: 'center' },
      ),
      minH: theme.num('control.min-size-small').value - 2 * border,
      radius: corners(theme),
      // The line, transparent at rest, sits in a margin of its width.
      margin: [border, border, border, border],
      ...(hovered ? { fill: theme.color('surface'), stroke: line(theme, theme.color(ink)) } : {}),
    },
  );
}

/** The hairline before the danger item, with space-1 on each side. */
function separator(theme: Theme): FrameNode {
  const room = theme.num('space.1').value;
  return frame('separator', 'separator', [], {
    h: 'fill',
    v: 'fix',
    height: theme.num('border.width').value,
    fill: theme.color('line'),
    margin: [room, 0, room, 0],
  });
}

/** The list: lifted paper with the ink line, space-1 around the items, at least 11rem wide. */
function menuList(theme: Theme, kit: (name: string) => Icon): FrameNode {
  const room = theme.num('space.1');
  const children: DesignNode[] = rowActions.flatMap((item) => [
    ...(item.kind === 'danger' ? [separator(theme)] : []),
    menuItem(theme, kit(item.icon), item, false),
  ]);
  return frame('list', 'list', children, {
    h: 'fix',
    width: itemWidth(theme) + 2 * room.value,
    layout: flex('column', px(0), [room, room, room, room]),
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('text')),
    radius: corners(theme),
    shadows: [theme.shadow('lift')],
  });
}

/** The button that opens it: its words and the chevron, or only an icon (a row's "more"), square. */
function trigger(
  theme: Theme,
  kit: (name: string) => Icon,
  iconOnly: boolean,
  small: boolean,
): FrameNode {
  const border = theme.num('border.width').value;
  const least = theme.num(small ? 'control.min-size-small' : 'control.min-size').value - 2 * border;
  const style = theme.text('ui-small-bold', 'text');
  const block = theme.num(small ? 'control.padding-block-small' : 'control.padding-block');
  const inline = theme.num(small ? 'control.padding-inline-small' : 'control.padding-inline');
  const look = {
    minH: least,
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('text')),
    radius: corners(theme),
  };
  if (iconOnly)
    return frame(
      'button',
      'button',
      [iconDesign(kit('more'), 1.1 * style.size, theme.color('text'), { instance: true })],
      {
        ...look,
        h: 'fix',
        width: least,
        layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
          align: 'center',
          justify: 'center',
        }),
      },
    );
  return frame(
    'button',
    'button',
    [
      text('label', 'Actions', style),
      iconDesign(kit('chevron-down'), 0.9 * style.size, theme.color('text'), { instance: true }),
    ],
    {
      ...look,
      layout: flex(
        'row',
        theme.num(small ? 'space.1' : 'space.2'),
        [block, inline, block, inline],
        {
          align: 'center',
          justify: 'center',
        },
      ),
    },
  );
}

function menu(theme: Theme, kit: (name: string) => Icon, props: readonly string[]): FrameNode {
  const [kind, size, open] = props;
  // Each line sits outside its board: a margin of its width keeps it inside the Menu, as in the CSS.
  const b = theme.num('border.width').value;
  const edge = [b, b, b, b] as const;
  const button = { ...trigger(theme, kit, kind === 'icon', size === 'small'), margin: edge };
  const list = { ...menuList(theme, kit), margin: edge };
  return frame('menu', 'Menu', open === 'yes' ? [button, list] : [button], {
    // The script places the list 8px under the button.
    layout: flex('column', px(8), [px(0), px(0), px(0), px(0)]),
  });
}

/** Menu: the button (words and chevron, or an icon alone), medium or small, closed or open with its list. */
export function menuSet(theme: Theme, kit: (name: string) => Icon): ComponentSet {
  const variants = ['label', 'icon'].flatMap((kind) =>
    ['medium', 'small'].flatMap((size) =>
      ['no', 'yes'].map((open) => ({
        props: [kind, size, open],
        design: menu(theme, kit, [kind, size, open]),
      })),
    ),
  );
  return {
    key: 'menu',
    name: 'Menu',
    properties: ['Trigger', 'Size', 'Open'],
    variants,
    width: 1000,
  };
}

/** One item of the list: an action, the current link, the danger one; at rest or hovered (focused alike). */
export function menuItemSet(theme: Theme, kit: (name: string) => Icon): ComponentSet {
  const variants = Object.values(kinds).flatMap((item) =>
    ['default', 'hover'].map((state) => ({
      props: [item.kind, state],
      design: {
        ...menuItem(theme, kit(item.icon), item, state === 'hover'),
        h: 'fix' as const,
        width: itemWidth(theme) - 2 * theme.num('border.width').value,
        margin: undefined,
        key: 'menu-item',
        name: 'Menu item',
      },
    })),
  );
  return {
    key: 'menu-item',
    name: 'Menu item',
    properties: ['Kind', 'State'],
    variants,
    width: 760,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const hoverStyle =
  'background: var(--feitio-color-surface); border-color: var(--feitio-color-text)';
const dangerHoverStyle =
  'background: var(--feitio-color-surface); border-color: var(--feitio-color-error)';

function itemMarkup(item: Item, hovered: boolean, extra = ''): string {
  const style = hovered ? ` style="${item.kind === 'danger' ? dangerHoverStyle : hoverStyle}"` : '';
  const words = `${iconMarkup(item.icon)}<span>${item.words}</span>`;
  return item.kind === 'current'
    ? `<a href="#" aria-current="true"${extra}${style}>${words}</a>`
    : `<button type="button"${item.kind === 'danger' ? ' data-variant="danger"' : ''}${extra}${style}>${words}</button>`;
}

function buttonMarkup(kind: string, size: string): string {
  const small = size === 'small' ? ' data-size="small"' : '';
  return kind === 'icon'
    ? `<button type="button" class="feitio-button"${small} data-icon-only aria-label="More">${iconMarkup('more')}</button>`
    : `<button type="button" class="feitio-button"${small}>Actions${iconMarkup('chevron-down')}</button>`;
}

function menuMarkup([kind, size, open]: readonly string[]): string {
  const items = rowActions.map((item) => `<li>${itemMarkup(item, false)}</li>`).join('');
  const list =
    open === 'yes' ? `<ul class="feitio-menu-list" style="position: static">${items}</ul>` : '';
  return `<span class="feitio-menu" data-ref style="display: inline-flex; flex-direction: column; align-items: flex-start; gap: 8px">${buttonMarkup(kind ?? 'label', size ?? 'medium')}${list}</span>`;
}

function menuItemMarkup([kind, state]: readonly string[]): string {
  const item = kinds[kind ?? 'action'] as Item;
  // The item alone, in a list without its paper, as wide as the list's inside.
  return `<span class="feitio-menu"><ul class="feitio-menu-list" style="position: static; padding: 0; border: 0; box-shadow: none; min-inline-size: 0; inline-size: 166px; background: none"><li>${itemMarkup(item, state === 'hover', ' data-ref')}</li></ul></span>`;
}

function menuSets(kit: Kit) {
  return [menuSet(kit.theme, kit.icon), menuItemSet(kit.theme, kit.icon)];
}

function menuReference(setKey: string, props: readonly string[]): string | undefined {
  if (setKey === 'menu') return menuMarkup(props);
  return setKey === 'menu-item' ? menuItemMarkup(props) : undefined;
}

export const menuComponent: ComponentDefinition = {
  name: 'Menu',
  sets: menuSets,
  reference: menuReference,
};
