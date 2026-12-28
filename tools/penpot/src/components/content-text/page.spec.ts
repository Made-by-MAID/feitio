import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { pageComponent, pageSet } from './page.ts';

describe('pageSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = pageSet(theme, icons);
  const find = (layout: string) =>
    set.variants.find((v) => v.props[0] === layout)?.design as FrameNode;

  test('the header, then the content, space.5 apart', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual([
      'dashboard',
      'sections',
      'detail',
      'board',
    ]);
    expect(find('sections').layout?.gap.token).toBe('space.5');
    expect(find('sections').children[0]?.name).toBe('PageHeader');
    expect(find('dashboard').children[1]?.name).toBe('Grid');
    // With no actions and the page's width, the lede stays on the title's line, at its measure.
    const head = (find('board').children[0] as FrameNode).children[0] as FrameNode;
    const row = (head.children[0] as FrameNode).children[0] as FrameNode;
    expect(row.children[2]).toMatchObject({ key: 'lede', width: 736 });
  });

  test('detail: the content and its 18rem summary beside it, space.6 apart', () => {
    const detail = find('detail').children[1] as FrameNode;
    expect(detail.layout?.gap.token).toBe('space.6');
    expect((detail.children[1] as FrameNode).width).toBe(288);
    expect(pageComponent.reference('page', ['detail'])).toContain('class="feitio-page-detail"');
    expect(pageComponent.reference('page', ['board'])).toContain('data-layout="board"');
  });
});
