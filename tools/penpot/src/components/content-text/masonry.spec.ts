import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { masonryComponent, masonrySet } from './masonry.ts';

describe('masonrySet', async () => {
  const { theme } = await feitioFixture();
  const set = masonrySet(theme);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('balanced columns in reading order, capped by max', () => {
    expect(find('4', 'regular', 'none').children).toHaveLength(2);
    expect(find('4', 'narrow', 'none').children).toHaveLength(4);
    const capped = find('4', 'narrow', '3');
    expect(capped.children).toHaveLength(3);
    expect((capped.children[0] as FrameNode).children.map((b) => b.key)).toEqual([
      'block-1',
      'block-2',
    ]);
  });

  test('the HTML: every block in order, with its attributes', () => {
    const html = masonryComponent.reference('masonry', ['4', 'narrow', '3']) as string;
    expect(html).toContain('data-min="narrow" data-max="3"');
    expect(html.match(/<div style/g)).toHaveLength(7);
  });
});
