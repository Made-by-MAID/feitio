import { describe, expect, test } from 'bun:test';
import type { TextNode } from '../../modules/design/data/node.ts';
import { child, references, testKit, variant } from './test-kit.ts';
import { treeComponent, treeRowSet, treeSet } from './tree.ts';

describe('Tree', async () => {
  const kit = await testKit();

  test('the tree, filtered with the match marked, and nothing found', () => {
    const set = treeSet(kit.theme, kit);
    expect(child(variant(set, 'default'), 'plan').fill?.token).toBe('color.surface-raised');
    expect(child(variant(set, 'filtered'), 'mark').fill?.token).toBe('color.warn-surface');
    expect(variant(set, 'nothing-found').children).toHaveLength(1);
  });

  test('a row: indented by level, files past the arrow; hovered and current raised, current heavy; focus inside', () => {
    const set = treeRowSet(kit.theme, kit);
    expect(variant(set, 'folder', 'rest').children[0]?.kind).toBe('frame');
    const folder = child(variant(set, 'folder', 'rest'), 'row');
    expect(folder.layout?.padding[3].value).toBe(8);
    expect(child(variant(set, 'file', 'rest'), 'row').layout?.padding[3].value).toBe(28);
    expect(child(variant(set, 'open-folder', 'rest'), 'icon').instanceOf).toBe('icon/chevron-down');
    const current = child(variant(set, 'file', 'current'), 'name') as unknown as TextNode;
    expect(current.style.weight).toBe(800);
    expect(child(variant(set, 'file', 'hover'), 'row').fill?.token).toBe('color.surface-raised');
    expect(child(variant(set, 'file', 'focus'), 'row').stroke?.align).toBe('inner');
    const html = references(treeComponent, kit);
    expect(html[0]).toContain('class="empty"');
    expect(html[1]).toContain('<mark>Plan</mark>');
    expect(html[2]).toContain('class="none"');
  });
});
