import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { diffViewComponent, diffViewSet } from './diff-view.ts';

describe('diffViewSet', async () => {
  const { theme } = await feitioFixture();
  const set = diffViewSet(theme);
  const [folded, unfolded, same] = set.variants.map((v) => v.design) as [
    FrameNode,
    FrameNode,
    FrameNode,
  ];

  test('the fold on raised paper, then the lines; unfolded, every line', () => {
    expect(folded.children[0]).toMatchObject({
      key: 'fold',
      fill: { token: 'color.surface-raised' },
    });
    expect(folded.children).toHaveLength(6);
    expect(unfolded.children).toHaveLength(10);
    expect(folded.stroke?.paint.token).toBe('color.line');
  });

  test('removed in wine with −, added in moss with +, the number soft in its column', () => {
    const removed = folded.children[2] as FrameNode;
    expect(removed.fill?.token).toBe('color.error-surface');
    const sign = (removed.children[1] as FrameNode).children[0] as TextNode;
    expect(sign).toMatchObject({
      text: '−',
      style: { weight: 800, color: { token: 'color.error' } },
    });
    expect((folded.children[3] as FrameNode).fill?.token).toBe('color.ok-surface');
    expect((folded.children[1] as FrameNode).fill).toBeUndefined();
    expect((removed.children[0] as FrameNode).width).toBeCloseTo(38.4, 5);
  });

  test('the same text says so', () => {
    expect((same.children[0] as TextNode).style.typography).toBe('typography.body');
    expect(diffViewComponent.reference('diff-view', ['same'])).toContain('feitio-diff-same');
    expect(diffViewComponent.reference('diff-view', ['unfolded'])).toContain(
      '<details class="fold" open>',
    );
    expect(diffViewComponent.reference('diff-view', ['folded'])).toContain('<del class="t">');
  });
});
