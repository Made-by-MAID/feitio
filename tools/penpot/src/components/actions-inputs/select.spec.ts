import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { selectComponent, selectFilterSet, selectSet } from './select.ts';

describe('selectSet and selectFilterSet', async () => {
  const { theme, icons } = await feitioFixture();
  const chevron = icons.get('chevron-down') as Icon;
  const set = selectSet(theme, chevron);
  const find = (state: string) =>
    (set.variants.find((v) => v.props[0] === state) as { design: FrameNode }).design.children;

  test('no choice in soft ink, chosen in ink, the chevron at the end', () => {
    const empty = find('empty')[0] as FrameNode;
    expect((empty.children[0] as TextNode).style.color.token).toBe('color.text-soft');
    expect((empty.children[1] as FrameNode).instanceOf).toBe('icon/chevron-down');
    expect(((find('chosen')[0] as FrameNode).children[0] as TextNode).text).toContain('São Paulo');
  });

  test('open: the lifted list under the box, the chosen option bold', () => {
    const list = find('open')[1] as FrameNode;
    expect(list.shadows?.[0]?.token).toBe('shadow.lift');
    expect(((list.children[0] as FrameNode).children[0] as TextNode).style.typography).toBe(
      'typography.ui-body-bold',
    );
    expect(selectComponent.reference('select', ['open'])).toBeUndefined();
  });

  test('filter look: the soft line on All, the ink line once on', () => {
    const filters = selectFilterSet(theme, chevron).variants.map((v) => v.design as FrameNode);
    expect(filters[0]?.stroke?.paint.token).toBe('color.line');
    expect(filters[1]?.stroke?.paint.token).toBe('color.text');
    expect(selectComponent.reference('select-filter', ['focus'])).toContain('outline');
  });
});
