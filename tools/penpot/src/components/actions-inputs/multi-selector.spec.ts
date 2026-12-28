import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { multiSelectorComponent, multiSelectorSet } from './multi-selector.ts';

describe('multiSelectorSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = multiSelectorSet(theme, icons.get('close') as Icon);
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const box = (state: string) => find(state).children[0] as FrameNode;
  const picks = (state: string) => box(state).children[0] as FrameNode;

  test('nine states; the picks are tags inside the field', () => {
    expect(set.variants).toHaveLength(9);
    expect(box('empty').children).toHaveLength(1);
    expect(picks('picked').children).toHaveLength(2);
  });

  test('a pick: raised paper, the ink line, bold words and its remove button', () => {
    const tag = picks('picked').children[0] as FrameNode;
    expect(tag).toMatchObject({
      fill: { token: 'color.surface-raised' },
      stroke: { paint: { token: 'color.text' } },
    });
    expect((tag.children[0] as TextNode).style.typography).toBe('typography.ui-small-bold');
    expect(tag.children[1]).toMatchObject({ width: 28, height: 28 });
    expect((picks('remove-hover').children[0] as FrameNode).children[1]).toMatchObject({
      fill: { token: 'color.surface' },
    });
  });

  test('open lists what is left; full says the limit; disabled softens the words', () => {
    expect((find('open').children[1] as FrameNode).children).toHaveLength(2);
    expect((find('full').children[1] as TextNode).text).toContain('2 of 2');
    const tag = picks('disabled').children[0] as FrameNode;
    expect((tag.children[0] as TextNode).style.color.token).toBe('color.text-soft');
  });

  test('the HTML', () => {
    expect(multiSelectorComponent.reference('multi-selector', ['empty'])).toContain(
      'placeholder="Add tags"',
    );
    expect(multiSelectorComponent.reference('multi-selector', ['full'])).toContain('class="limit"');
    expect(multiSelectorComponent.reference('multi-selector', [])).toContain('<li><span>Design');
  });
});
