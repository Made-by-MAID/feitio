import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { skeletonComponent, skeletonSet } from './skeleton.ts';

describe('skeletonSet', async () => {
  const { theme } = await feitioFixture();
  const set = skeletonSet(theme);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('three shapes in three sizes', () => {
    expect(set.variants).toHaveLength(9);
  });

  test('text: three lines at 0.8 of the font, the last at 62%, space.2 apart', () => {
    const text = find('text', 'medium');
    expect(text.layout?.gap.token).toBe('space.2');
    const bones = text.children as FrameNode[];
    expect(bones.map((b) => b.height)).toEqual([16, 16, 16]);
    expect(bones[2]?.width).toBeCloseTo(198.4);
    expect((find('text', 'small').children[0] as FrameNode).height).toBeCloseTo(12.8);
    expect((find('text', 'large').children[0] as FrameNode).height).toBeCloseTo(19.2);
    expect(bones[0]?.fill?.token).toBeUndefined();
  });

  test('block: space.7 high, twice or three times; circle: space.5 to space.7, round', () => {
    expect((find('block', 'small').children[0] as FrameNode).height).toBe(96);
    expect((find('block', 'large').children[0] as FrameNode).height).toBe(288);
    const circle = find('circle', 'large');
    expect(circle.width).toBeUndefined();
    expect(circle.children[0]).toMatchObject({ width: 96, height: 96 });
  });

  test('the HTML: the bones at rest', () => {
    const html = skeletonComponent.reference('skeleton', ['circle', 'small']) ?? '';
    expect(html).toContain('data-size="small"');
    expect(html).toContain('width: 40px');
    expect(skeletonComponent.reference('skeleton', [])).toContain('animation: none');
  });
});
