import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { checkboxTreeComponent, checkboxTreeSet, markOf } from './checkbox-tree.ts';

describe('checkboxTreeSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = checkboxTreeSet(theme, {
    right: icons.get('chevron-right') as Icon,
    down: icons.get('chevron-down') as Icon,
  });
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const head = (state: string, g = 0) =>
    (find(state).children[g] as FrameNode).children[0] as FrameNode;
  const box = (state: string, g = 0) =>
    (head(state, g).children[0] as FrameNode).children[0] as FrameNode;

  test('four states, three groups; the open one shows its items, indented past the box', () => {
    expect(set.variants).toHaveLength(4);
    const posts = find('default').children[0] as FrameNode;
    expect((posts.children[1] as FrameNode).layout?.padding[3].value).toBe(26.4);
    expect((find('default').children[1] as FrameNode).children).toHaveLength(1);
  });

  test('a group partly on has the dash, all on the tick, none the empty box; its count beside it', () => {
    expect(box('default', 0).children[0]?.key).toBe('dash');
    expect(box('default', 2).children[0]?.key).toBe('tick');
    expect(box('default', 1).children).toHaveLength(0);
    expect((head('default').children[1] as TextNode).text).toBe('2 of 3');
    expect(markOf({ key: 'k', words: 'w', open: false, items: [] })).toBe('off');
  });

  test('the toggle hovered on raised paper; the box focused with its ring; disabled greyed and soft', () => {
    expect((head('toggle-hover').children[2] as FrameNode).fill?.token).toBe(
      'color.surface-raised',
    );
    expect(box('focus').halo?.paint.token).toBe('color.surface');
    expect(box('disabled').opacity).toBe(0.4);
    expect(
      ((head('disabled').children[0] as FrameNode).children[1] as TextNode).style.color.token,
    ).toBe('color.text-soft');
  });

  test('the HTML', () => {
    expect(checkboxTreeComponent.reference('checkbox-tree', ['disabled'])).toContain(
      '<fieldset class="feitio-tree" data-ref style="width: fit-content" disabled>',
    );
    expect(checkboxTreeComponent.reference('checkbox-tree', [])).toContain('data-mixed');
  });
});
