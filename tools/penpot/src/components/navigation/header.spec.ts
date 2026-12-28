import { describe, expect, test } from 'bun:test';
import type { TextNode } from '../../modules/design/data/node.ts';
import { headerAreaSet, headerComponent, headerSet } from './header.ts';
import { child, references, testKit, variant } from './test-kit.ts';

describe('Header', async () => {
  const kit = await testKit();

  test('wide: the brand, the areas, the tools; narrow: the Menu instead of the areas; an ink line under it', () => {
    const set = headerSet(kit.theme, kit);
    const wide = variant(set, 'wide');
    expect(child(wide, 'areas').children).toHaveLength(4);
    expect(() => child(wide, 'menu')).toThrow();
    expect(wide.children.at(-1)).toMatchObject({ height: 1, fill: { token: 'color.text' } });
    const narrow = variant(set, 'narrow');
    expect(() => child(narrow, 'areas')).toThrow();
    expect((child(narrow, 'menu').children[0] as TextNode).text).toBe('Menu');
  });

  test('an area: clear line at rest, underlined on hover, placed paper when current, ringed on focus', () => {
    const set = headerAreaSet(kit.theme);
    expect(variant(set, 'rest').stroke?.paint.value.opacity).toBe(0);
    expect((variant(set, 'hover').children[0] as TextNode).style.underline).toBe(true);
    expect(variant(set, 'current').fill?.token).toBe('color.surface-top');
    expect(variant(set, 'focus').halo?.paint.token).toBe('color.accent');
    const html = references(headerComponent, kit);
    expect(html[0]).toContain('aria-current="true"');
    expect(html.at(-1)).toContain('outline');
  });
});
