import { describe, expect, test } from 'bun:test';
import type { TextNode } from '../../modules/design/data/node.ts';
import { detailsComponent, detailsSet } from './details.ts';
import { child, references, testKit, variant } from './test-kit.ts';

describe('Details', async () => {
  const kit = await testKit();
  const set = detailsSet(kit.theme, kit.icon('chevron-right'), kit.icon('chevron-down'));

  test('closed, open and focused', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual(['closed', 'open', 'focus']);
  });

  test('the summary is bold, underlined, in the orange for text; open turns the arrow and shows the content', () => {
    const closed = variant(set, 'closed');
    const words = child(closed, 'words') as unknown as TextNode;
    expect(words.style).toMatchObject({
      weight: 700,
      underline: true,
      color: { token: 'color.accent-strong' },
    });
    expect(closed.children).toHaveLength(1);
    const open = variant(set, 'open');
    expect(child(open, 'icon').instanceOf).toBe('icon/chevron-down');
    expect(child(open, 'content').layout?.padding[3].value).toBe(24);
    expect(child(variant(set, 'focus'), 'summary').halo).toBeDefined();
    expect(references(detailsComponent, kit)[1]).toContain(' open');
  });
});
