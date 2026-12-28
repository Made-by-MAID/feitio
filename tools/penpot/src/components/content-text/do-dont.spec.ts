import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { doDontComponent, doDontSet } from './do-dont.ts';

describe('doDontSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = doDontSet(theme, icons);
  const [wide, narrow] = set.variants.map((v) => v.design as FrameNode) as [FrameNode, FrameNode];

  test('moss for the right way, wine for the wrong one, each verdict with its icon', () => {
    const [good, bad] = wide.children as [FrameNode, FrameNode];
    expect((good.children[0] as FrameNode).fill?.token).toBe('color.ok-surface');
    expect((bad.children[0] as FrameNode).fill?.token).toBe('color.error-surface');
    expect(((bad.children[0] as FrameNode).children[1] as TextNode).style.color.token).toBe(
      'color.error',
    );
  });

  test('side by side in two columns, stacked when narrow, lines included in the widths', () => {
    expect(wide.layout?.dir).toBe('row');
    expect((wide.children[0] as FrameNode).width).toBe(306);
    expect(narrow.layout?.dir).toBe('column');
    expect((narrow.children[0] as FrameNode).width).toBe(318);
    expect(doDontComponent.reference('do-dont', ['narrow'])).toContain('width: 320px');
  });
});
