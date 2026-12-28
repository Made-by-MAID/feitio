import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, RectNode, TextNode } from '../../modules/design/data/node.ts';
import { segmentedBarComponent, segmentedBarSet } from './segmented-bar.ts';

describe('segmentedBarSet', async () => {
  const { theme } = await feitioFixture();
  const set = segmentedBarSet(theme);
  const [three, five] = set.variants.map((v) => v.design) as [FrameNode, FrameNode];

  test('the parts side by side on a space.4 rail, each its share of it', () => {
    const rail = three.children[1] as FrameNode;
    expect(rail.height).toBe(24);
    const rects = rail.children as RectNode[];
    expect(rects.map((r) => r.width)).toEqual([240, 100, 60]);
    expect(rects.map((r) => r.at?.x)).toEqual([0, 240, 340]);
    expect(rects.map((r) => r.fill.token)).toEqual([
      'color.text',
      'color.accent',
      'color.text-soft',
    ]);
  });

  test('"Other" is ink at 30% on the paper, without a token', () => {
    const other = ((five.children[1] as FrameNode).children[4] as RectNode).fill;
    expect(other.token).toBeUndefined();
  });

  test('the legend wraps; each key on the baseline before its name, number and share', () => {
    const legend = five.children[2] as FrameNode;
    expect(legend.layout).toMatchObject({ wrap: true, crossGap: { token: 'space.2' } });
    const item = legend.children[0] as FrameNode;
    expect((item.children[0] as FrameNode).width).toBeCloseTo(10.4);
    expect((item.children[1] as TextNode).text).toBe('LinkedIn 8 · 40%');
  });

  test('the HTML', () => {
    expect(segmentedBarComponent.reference('segmented-bar', ['five'])).toContain(
      'data-tone="other"',
    );
    expect(segmentedBarComponent.reference('segmented-bar', [])).toContain('Posts by stage');
  });
});
