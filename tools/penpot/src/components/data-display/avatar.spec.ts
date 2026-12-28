import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { avatarComponent, avatarSet } from './avatar.ts';

describe('avatarSet', async () => {
  const { theme } = await feitioFixture();
  const set = avatarSet(theme);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('three variants in three sizes: 28, 40 and 56 with the line', () => {
    expect(set.variants).toHaveLength(9);
    expect(find('default', 'small').width).toBe(26);
    expect(find('default', 'medium').width).toBe(38);
    expect(find('default', 'large').width).toBe(54);
  });

  test('raised paper and an ink ring; heavy initials', () => {
    const seal = find('default', 'medium');
    expect(seal.fill?.token).toBe('color.surface-raised');
    expect(seal.radius?.[0]?.value).toBe(19);
    expect(seal.stroke?.paint.token).toBe('color.text');
    expect((seal.children[0] as TextNode).style).toMatchObject({ weight: 800, size: 16 });
  });

  test('ink is the dark seal; system a dashed routine', () => {
    const ink = find('ink', 'large');
    expect(ink.fill?.token).toBe('color.text');
    expect((ink.children[0] as TextNode).style).toMatchObject({
      size: 20,
      color: { token: 'color.surface' },
    });
    expect(find('system', 'small').stroke?.style).toBe('dashed');
    expect((find('system', 'small').children[0] as TextNode).text).toBe('·');
  });

  test('the reference names its size and variant', () => {
    expect(avatarComponent.reference('avatar', ['ink', 'small'])).toContain(
      'data-size="small" data-variant="ink"',
    );
    expect(avatarComponent.reference('avatar', ['default', 'medium'])).not.toContain('data-size');
  });
});
