import { describe, expect, test } from 'bun:test';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { fade, scrollFadeComponent, scrollFadeSet } from './scroll-fade.ts';
import { references, testKit, variant } from './test-kit.ts';

describe('ScrollFade', async () => {
  const kit = await testKit();

  test('3rem of bands of the surface, growing opaque to the foot', () => {
    const f = fade(kit.theme);
    expect(f.height).toBe(48);
    const opacities = f.children.map((c) => c.opacity ?? 1);
    expect(opacities).toEqual([...opacities].sort((a, b) => a - b));
    expect((f.children[0] as { fill: { token: string } }).fill.token).toBe('color.surface');
  });

  test('over the foot of a box while there is more; gone at the end', () => {
    const set = scrollFadeSet(kit.theme);
    expect((variant(set, 'yes').children[1] as FrameNode).name).toBe('ScrollFade');
    expect(variant(set, 'no').children).toHaveLength(1);
    expect(references(scrollFadeComponent, kit)[0]).toContain('data-visible');
  });
});
