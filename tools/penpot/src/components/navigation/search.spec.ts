import { describe, expect, test } from 'bun:test';
import type { TextNode } from '../../modules/design/data/node.ts';
import { searchComponent, searchSet } from './search.ts';
import { child, references, testKit, variant } from './test-kit.ts';

describe('Search', async () => {
  const kit = await testKit();
  const set = searchSet(kit.theme, kit);

  test('lifted paper; just opened, with results (the first marked), nothing found', () => {
    const open = variant(set, 'open');
    expect(open.shadows?.[0]?.token).toBe('shadow.lift');
    expect((child(open, 'value') as unknown as TextNode).style.color.token).toBe('color.text-soft');
    expect(() => child(open, 'results')).toThrow();
    const results = variant(set, 'results');
    expect(child(results, 'result-1').fill?.token).toBe('color.surface');
    expect(child(results, 'result-2').stroke?.paint.value.opacity).toBe(0);
    expect(child(variant(set, 'nothing-found'), 'empty')).toBeDefined();
    const html = references(searchComponent, kit);
    expect(html[1]).toContain('data-active');
    expect(html[2]).toContain('class="empty"');
    expect(html[0]).toContain('.search-head');
  });
});
