import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { blockComponent, blockSet } from './block.ts';

describe('blockSet', async () => {
  const { theme } = await feitioFixture();

  test('raised paper, space.5 above and below, space.4 at the sides, the hand-cut corners', () => {
    const block = blockSet(theme).variants[0]?.design as FrameNode;
    expect(block.fill?.token).toBe('color.surface-raised');
    expect(block.layout?.padding.map((p) => p.token)).toEqual([
      'space.5',
      'space.4',
      'space.5',
      'space.4',
    ]);
    expect(block.radius?.map((r) => r.token)).toContain('radius.top-right');
    expect(blockComponent.reference('block', ['title-and-text'])).toContain('class="feitio-block"');
  });
});
