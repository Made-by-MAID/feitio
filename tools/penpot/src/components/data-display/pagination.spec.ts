import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { pagesAround, paginationComponent, paginationSet } from './pagination.ts';

describe('paginationSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = paginationSet(theme, {
    left: icons.get('chevron-left') as Icon,
    right: icons.get('chevron-right') as Icon,
  });
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;
  const keys = (design: FrameNode) => (design.children[0] as FrameNode).children.map((c) => c.key);

  test('the first, the neighbours and the last page', () => {
    expect(pagesAround(1, 10)).toEqual([1, 2, 10]);
    expect(pagesAround(5, 10)).toEqual([1, 4, 5, 6, 10]);
  });

  test('Previous and Next go away at the ends; a gap between distant pages', () => {
    expect(set.variants).toHaveLength(6);
    expect(keys(find('first', 'no'))).toEqual(['page-1', 'page-2', 'gap-10', 'page-10', 'next']);
    expect(keys(find('middle', 'no'))).toEqual([
      'previous',
      'page-1',
      'gap-4',
      'page-4',
      'page-5',
      'page-6',
      'gap-10',
      'page-10',
      'next',
    ]);
    expect(keys(find('last', 'no'))[0]).toBe('previous');
    expect(keys(find('last', 'no')).at(-1)).toBe('page-10');
  });

  test('links in strong accent, underlined; the current page bold in its ink line, 40px with it', () => {
    const pages = find('middle', 'yes').children[0] as FrameNode;
    const link = pages.children.find((c) => c.key === 'page-4') as FrameNode;
    expect((link.children[0] as TextNode).style).toMatchObject({
      underline: true,
      color: { token: 'color.accent-strong' },
    });
    const current = pages.children.find((c) => c.key === 'page-5') as FrameNode;
    expect(current).toMatchObject({
      minW: 38,
      minH: 38,
      stroke: { paint: { token: 'color.text' } },
    });
    expect(find('middle', 'yes').children).toHaveLength(2);
    expect(find('middle', 'no').children).toHaveLength(1);
  });

  test('the reference turns the previous chevron and leaves out what is not there', () => {
    expect(paginationComponent.reference('pagination', ['first', 'no'])).not.toContain('Previous');
    expect(paginationComponent.reference('pagination', ['last', 'yes'])).toContain('per-page');
    expect(paginationComponent.reference('pagination', ['middle', 'no'])).toContain('class="gap"');
  });
});
