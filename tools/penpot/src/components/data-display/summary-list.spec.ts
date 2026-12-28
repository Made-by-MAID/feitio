import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { keyWidth, summaryListComponent, summaryListSet } from './summary-list.ts';

describe('summaryListSet', async () => {
  const { theme } = await feitioFixture();
  const set = summaryListSet(theme);
  const [withChange, without] = set.variants.map((v) => v.design) as [FrameNode, FrameNode];

  test('the key column: a third of the room left, never under 8rem', () => {
    expect(keyWidth(560, 24, 0)).toBeCloseTo(170.67, 1);
    expect(keyWidth(300, 24, 49)).toBe(128);
  });

  test('rows between hairlines, the key bold, the value plain, a Change link at the end', () => {
    expect(withChange.children.map((c) => c.key).slice(0, 3)).toEqual([
      'rule-0',
      'row-0',
      'rule-1',
    ]);
    const row = withChange.children[1] as FrameNode;
    const [key, value, change] = row.children as [TextNode, TextNode, TextNode];
    expect(key.style.typography).toBe('typography.tag');
    expect(value.style.lineHeight).toBe(1.4);
    expect(change.style).toMatchObject({
      underline: true,
      color: { token: 'color.accent-strong' },
    });
    expect(row.layout?.padding[0].token).toBe('space.3');
    expect((without.children[1] as FrameNode).children).toHaveLength(2);
  });

  test('the reference is a definition list', () => {
    expect(summaryListComponent.reference('summary-list', ['yes'])).toContain('class="change"');
    expect(summaryListComponent.reference('summary-list', ['no'])).not.toContain('change');
  });
});
