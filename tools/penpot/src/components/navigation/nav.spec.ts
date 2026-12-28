import { describe, expect, test } from 'bun:test';
import type { TextNode } from '../../modules/design/data/node.ts';
import { navComponent, navPlaceSet, navSet } from './nav.ts';
import { child, references, testKit, variant } from './test-kit.ts';

describe('Nav', async () => {
  const kit = await testKit();

  test('groups space-5 apart with soft titles; collapsed, a rail of icons space-3 apart', () => {
    const set = navSet(kit.theme, kit);
    expect(variant(set, 'expanded').layout?.gap.token).toBe('space.5');
    expect(child(variant(set, 'expanded'), 'title')).toBeDefined();
    expect(variant(set, 'collapsed').layout?.gap.token).toBe('space.3');
  });

  test('a place: a clear line at rest, placed paper with an ink line when current, the count on ink', () => {
    const set = navPlaceSet(kit.theme, kit);
    const rest = child(variant(set, 'expanded', 'rest'), 'link');
    expect(rest.stroke?.paint.value.opacity).toBe(0);
    expect(rest.margin).toEqual([1, 1, 1, 1]);
    const current = child(variant(set, 'expanded', 'current'), 'link');
    expect(current).toMatchObject({
      fill: { token: 'color.surface-top' },
      stroke: { paint: { token: 'color.text' } },
    });
    expect(child(current, 'count').fill?.token).toBe('color.text');
    const hover = child(variant(set, 'expanded', 'hover'), 'words') as unknown as TextNode;
    expect(hover.style.underline).toBe(true);
    expect(child(variant(set, 'expanded', 'focus'), 'link').halo).toBeDefined();
  });

  test('the rail: the words beside the icon on lifted paper on hover and focus', () => {
    const set = navPlaceSet(kit.theme, kit);
    expect(child(variant(set, 'collapsed', 'hover'), 'label').shadows?.[0]?.token).toBe(
      'shadow.lift',
    );
    expect(() => child(variant(set, 'collapsed', 'rest'), 'label')).toThrow();
    const html = references(navComponent, kit);
    expect(html[1]).toContain('data-collapsed');
    expect(html.join()).toContain('ref-hover');
  });
});
