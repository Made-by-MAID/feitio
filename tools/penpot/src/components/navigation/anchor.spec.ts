import { describe, expect, test } from 'bun:test';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { anchorComponent, anchorItemSet, anchorSet } from './anchor.ts';
import { child, references, testKit, variant } from './test-kit.ts';

describe('Anchor', async () => {
  const kit = await testKit();
  const arrow = kit.icon('chevron-right');

  test('the index: a title, the current section with its arrow, subsections one step in', () => {
    const index = variant(anchorSet(kit.theme, arrow), 'index');
    expect((child(index, 'when').children[0] as FrameNode).children[0]?.opacity).toBe(1);
    expect((child(index, 'props').children[0] as FrameNode).children[0]?.opacity).toBe(0);
    expect(child(index, 'sub').layout?.padding[3].token).toBe('space.3');
  });

  test('a section: soft at rest, inked and underlined on hover, bold when current, ringed on focus', () => {
    const set = anchorItemSet(kit.theme, arrow);
    function words(state: string): TextNode {
      return child(variant(set, state), 'words') as unknown as TextNode;
    }
    expect(words('rest').style.color.token).toBe('color.text-soft');
    expect(words('hover').style).toMatchObject({ underline: true, color: { token: 'color.text' } });
    expect(words('current').style.typography).toBe('typography.tag');
    expect(child(variant(set, 'focus'), 'link').halo).toBeDefined();
    const html = references(anchorComponent, kit);
    expect(html[0]).toContain('aria-current="location"');
    expect(html.at(-1)).toContain('outline');
  });
});
