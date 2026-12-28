import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { menuComponent, menuItemSet, menuSet } from './menu.ts';

describe('menuSet and menuItemSet', async () => {
  const { theme, icons } = await feitioFixture();
  const kit = (name: string) => icons.get(name) as Icon;
  const menus = menuSet(theme, kit);
  const items = menuItemSet(theme, kit);
  const menu = (props: string) =>
    menus.variants.find((v) => v.props.join() === props)?.design as FrameNode;
  const item = (props: string) =>
    items.variants.find((v) => v.props.join() === props)?.design as FrameNode;

  test('closed: the button only; open: the lifted list 8px under it', () => {
    expect(menu('label,medium,no').children).toHaveLength(1);
    const open = menu('label,medium,yes');
    expect(open.layout?.gap.value).toBe(8);
    const list = open.children[1] as FrameNode;
    expect(list.shadows?.[0]?.token).toBe('shadow.lift');
    expect(list.children.map((c) => c.key)).toEqual([
      'item-edit',
      'item-duplicate',
      'separator',
      'item-delete',
    ]);
  });

  test('icon only: a square button with the "more" icon', () => {
    const button = menu('icon,small,no').children[0] as FrameNode;
    expect(button.width).toBe(30);
    expect((button.children[0] as FrameNode).instanceOf).toBe('icon/more');
  });

  test('items: hovered on paper with the line; current bold; danger in wine', () => {
    expect(item('action,default').stroke).toBeUndefined();
    expect(item('action,hover')).toMatchObject({
      fill: { token: 'color.surface' },
      stroke: { paint: { token: 'color.text' } },
    });
    expect((item('current,default').children[1] as TextNode).style.typography).toBe(
      'typography.ui-small-bold',
    );
    expect(item('danger,hover').stroke?.paint.token).toBe('color.error');
  });

  test('the markup: an open list in the flow, an item alone', () => {
    expect(menuComponent.reference('menu', ['icon', 'small', 'yes'])).toContain('data-icon-only');
    expect(menuComponent.reference('menu-item', ['current', 'hover'])).toContain(
      'aria-current="true" data-ref',
    );
  });
});
