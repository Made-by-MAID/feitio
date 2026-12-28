import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { timestampComponent, timestampSet } from './timestamp.ts';

describe('timestampSet', async () => {
  const { theme } = await feitioFixture();
  const set = timestampSet(theme);

  test('relative up to a day, then the date, the year only when another', () => {
    expect(set.variants.map((v) => (v.design.children[0] as TextNode).text)).toEqual([
      'now',
      '3 minutes ago',
      'today 09:12',
      'yesterday 21:14',
      'Dec 17',
      'Mar 4, 2025',
    ]);
    expect(
      ((set.variants[0] as { design: FrameNode }).design.children[0] as TextNode).style.typography,
    ).toBe('typography.body');
  });

  test('the reference is a time with its instant', () => {
    expect(timestampComponent.reference('timestamp', ['date'])).toContain('datetime="2026-12-17"');
    expect(timestampComponent.reference('timestamp', ['never'])).toBeUndefined();
  });
});
