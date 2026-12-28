import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { comboboxComponent, comboboxSet, optionMarkup, optionRow } from './combobox.ts';

describe('comboboxSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = comboboxSet(theme, {
    search: icons.get('search') as Icon,
    chevron: icons.get('chevron-down') as Icon,
  });
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;
  const box = (...props: string[]) => find(...props).children[0] as FrameNode;

  test('the search look in eight states and the filter look in three', () => {
    expect(set.variants).toHaveLength(11);
    expect(find('search', 'empty')).toMatchObject({ width: 360 });
    expect(box('search', 'empty').layout?.padding.map((p) => p.token)).toEqual([
      'space.1',
      'space.3',
      'space.1',
      'space.3',
    ]);
  });

  test('the states of the box', () => {
    expect(box('search', 'hover').stroke?.paint.token).toBe('color.accent-strong');
    expect(box('search', 'focus').shadows).toHaveLength(1);
    expect(box('search', 'error').stroke?.paint.token).toBe('color.error');
    expect(box('search', 'disabled').fill?.token).toBe('color.surface-raised');
  });

  test('open: lifted paper under the field, the active option raised; nothing found: only the note', () => {
    const pop = find('search', 'open').children[1] as FrameNode;
    expect(pop).toMatchObject({ h: 'fill', shadows: [{ token: 'shadow.lift' }] });
    expect((pop.children[0] as FrameNode).fill?.token).toBe('color.surface-raised');
    const note = (find('search', 'nothing').children[1] as FrameNode).children[0] as FrameNode;
    expect((note.children[0] as TextNode).style.color.token).toBe('color.text-soft');
  });

  test('the match in heavy type, a pick in bold', () => {
    const row = optionRow(theme, { words: 'Product design', match: 'de' }, 'o');
    expect(row.children.map((c) => (c as TextNode).text)).toEqual(['Product ', 'de', 'sign']);
    expect((row.children[1] as TextNode).style.weight).toBe(800);
    expect(
      (optionRow(theme, { words: 'Draft', chosen: true }, 'o').children[0] as TextNode).style
        .weight,
    ).toBe(700);
  });

  test('the filter look: the soft line while off, the ink one when on', () => {
    expect(box('filter', 'off').stroke?.paint.token).toBe('color.line');
    expect(box('filter', 'on').stroke?.paint.token).toBe('color.text');
    expect(find('filter', 'open').children).toHaveLength(2);
  });

  test('the HTML', () => {
    expect(optionMarkup({ words: 'Design', match: 'de', active: true })).toBe(
      '<div role="option" aria-selected="true"><mark>De</mark>sign</div>',
    );
    expect(comboboxComponent.reference('combobox', ['filter', 'off'])).toContain('value="All"');
    expect(comboboxComponent.reference('combobox', ['filter', 'open'])).toContain('data-chosen');
    expect(comboboxComponent.reference('combobox', ['search', 'nothing'])).toContain(
      'Nothing called',
    );
    expect(comboboxComponent.reference('combobox', [])).toContain('Search tags');
  });
});
