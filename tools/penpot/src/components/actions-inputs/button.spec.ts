import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { buttonSet } from './button.ts';

describe('buttonSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = buttonSet(theme, icons.get('check') as never);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('every variant, size, icon and state: 36 buttons', () => {
    expect(set.properties).toEqual(['Variant', 'Size', 'Icon', 'State']);
    expect(set.variants).toHaveLength(36);
  });

  test('the default button: Feitio paddings and gap bound to tokens, the ink line outside', () => {
    const button = find('default', 'medium', 'no', 'default');
    expect(button.layout?.padding.map((p) => p.token)).toEqual([
      'control.padding-block',
      'control.padding-inline',
      'control.padding-block',
      'control.padding-inline',
    ]);
    expect(button.layout?.gap.token).toBe('space.2');
    expect(button.minH).toBe(42);
    expect(button.stroke).toMatchObject({
      align: 'outer',
      style: 'solid',
      paint: { token: 'color.text' },
    });
    expect(button.fill?.token).toBe('color.surface-top');
  });

  test('primary, small with an icon, hovered: accent, the icon in the ink of the word, the lifted shadow', () => {
    const button = find('primary', 'small', 'yes', 'hover');
    expect(button.fill?.token).toBe('color.accent');
    expect(button.shadows?.[0]?.token).toBe('shadow.lift');
    expect(button.layout?.gap.token).toBe('space.1');
    const [icon, label] = button.children as [FrameNode, TextNode];
    expect(icon.instanceOf).toBe('icon/check');
    expect(label.style.color.token).toBe('color.on-accent');
  });

  test('disabled: a dashed line; soft ink unless the variant has its own', () => {
    expect(find('default', 'medium', 'no', 'disabled').stroke?.style).toBe('dashed');
    expect(
      (find('default', 'medium', 'no', 'disabled').children[0] as TextNode).style.color.token,
    ).toBe('color.text-soft');
    expect(
      (find('danger', 'medium', 'no', 'disabled').children[0] as TextNode).style.color.token,
    ).toBe('color.error');
  });
});
