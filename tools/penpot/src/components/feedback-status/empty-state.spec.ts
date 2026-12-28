import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, PathNode, TextNode } from '../../modules/design/data/node.ts';
import { emptyStateComponent, emptyStateSet } from './empty-state.ts';

describe('emptyStateSet', async () => {
  const { theme } = await feitioFixture();
  const set = emptyStateSet(theme);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('three drawings (basket, torn paper, none), full or compact', () => {
    expect(set.variants).toHaveLength(6);
    const full = find('basket', 'default');
    expect(full).toMatchObject({ width: 478, stroke: { paint: { token: 'color.line' } } });
    expect(full.layout?.padding.map((p) => p.token)).toEqual([
      'space.6',
      'space.4',
      'space.6',
      'space.4',
    ]);
    expect(full.layout?.gap.token).toBe('space.3');
    const compact = find('torn', 'compact');
    expect(compact.layout?.padding[0].token).toBe('space.4');
    expect(compact.layout?.gap.token).toBe('space.2');
  });

  test('the drawing in ink with its orange touch; the title, the soft sentence, the next step', () => {
    const [art, title, sentence, button] = find('basket', 'default').children as [
      FrameNode,
      TextNode,
      TextNode,
      FrameNode,
    ];
    expect(art).toMatchObject({ width: 120, height: 100 });
    const paints = (art.children as PathNode[]).map((p) => p.stroke?.paint.token);
    expect(paints).toContain('color.accent');
    expect(paints).toContain('color.text');
    expect(title.style.size).toBe(24);
    expect(sentence.style.color.token).toBe('color.text-soft');
    expect(button.margin).toEqual([1, 1, 1, 1]);
    expect(find('none', 'default').children).toHaveLength(2);
  });

  test('the HTML: the illustration inlined with its orange class, compact', () => {
    expect(emptyStateComponent.reference('empty-state', ['torn', 'compact'])).toContain(
      'data-size="compact"',
    );
    expect(emptyStateComponent.reference('empty-state', ['basket', 'default'])).toContain(
      'class="feitio-hot"',
    );
    expect(emptyStateComponent.reference('empty-state', ['none', 'default'])).not.toContain('<svg');
    expect(emptyStateComponent.reference('empty-state', [])).toContain('No posts yet');
  });
});
