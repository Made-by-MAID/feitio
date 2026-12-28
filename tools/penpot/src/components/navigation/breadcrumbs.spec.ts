import { describe, expect, test } from 'bun:test';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { breadcrumbsComponent, breadcrumbsSet } from './breadcrumbs.ts';
import { child, references, testKit, variant } from './test-kit.ts';

describe('Breadcrumbs', async () => {
  const kit = await testKit();
  const set = breadcrumbsSet(kit.theme, kit.icon('chevron-right'), kit.icon('chevron-left'));

  test('two or three levels, or back on a phone; at rest or focused', () => {
    expect(set.properties).toEqual(['Levels', 'State']);
    expect(set.variants.map((v) => v.props.join())).toEqual([
      '2,default',
      '2,focus',
      '3,default',
      '3,focus',
      'back,default',
      'back,focus',
    ]);
  });

  test('links underlined, a chevron between, the current page soft', () => {
    const crumbs = variant(set, '3', 'default');
    const current = crumbs.children[2] as FrameNode;
    expect((current.children[0] as FrameNode).instanceOf).toBe('icon/chevron-right');
    expect((current.children[1] as TextNode).style.color.token).toBe('color.text-soft');
    expect((child(crumbs, 'word') as unknown as TextNode).style.underline).toBe(true);
  });

  test('focus rings the first link; back has the arrow turned back', () => {
    expect(child(variant(set, '2', 'focus'), 'link').halo?.paint.token).toBe('color.accent');
    expect(child(variant(set, 'back', 'default'), 'icon').instanceOf).toBe('icon/chevron-left');
    const html = references(breadcrumbsComponent, kit);
    expect(html[4]).toContain('class="back"');
    expect(html[1]).toContain('outline');
  });
});
