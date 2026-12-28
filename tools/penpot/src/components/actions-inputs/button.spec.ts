import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { buttonSet } from './button.ts';

describe('buttonSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = buttonSet(theme, icons.get('check') as never);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('every variant, size, icon and state: 108 buttons', () => {
    expect(set.properties).toEqual(['Variant', 'Size', 'Icon', 'State']);
    expect(set.variants).toHaveLength(108);
  });

  test('large: its paddings, least height and the body size', () => {
    const button = find('default', 'large', 'yes', 'default');
    expect(button.layout?.padding[0]?.token).toBe('control.padding-block-large');
    expect(button.minH).toBe(50);
    const [icon, label] = button.children as [FrameNode, TextNode];
    expect(label.style.typography).toBe('typography.ui-body-bold');
    expect(icon.width).toBeGreaterThan(17.6);
  });

  test('focus: the ring past the line; pressed: flat, no shadow', () => {
    const focus = find('primary', 'medium', 'no', 'focus');
    expect(focus.halo).toMatchObject({ width: { value: 4 }, paint: { token: 'color.surface' } });
    expect(focus.shadows?.[0]?.value.spread).toBe(7);
    expect(find('default', 'medium', 'no', 'pressed').shadows).toBeUndefined();
  });

  test('busy: says what it is doing and looks disabled', () => {
    const busy = find('default', 'small', 'no', 'busy');
    expect((busy.children[0] as TextNode).text).toBe('Saving…');
    expect(busy.stroke?.style).toBe('dashed');
  });

  test('a disabled primary keeps a solid accent line: its background reaches under the dashes', () => {
    expect(find('primary', 'medium', 'no', 'disabled').stroke).toMatchObject({
      style: 'solid',
      paint: { token: 'color.accent' },
    });
    expect(find('primary', 'large', 'yes', 'busy').stroke?.style).toBe('solid');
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
