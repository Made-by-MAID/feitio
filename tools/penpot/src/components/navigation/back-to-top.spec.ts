import { describe, expect, test } from 'bun:test';
import { backToTopComponent, backToTopSet } from './back-to-top.ts';
import { references, testKit, variant } from './test-kit.ts';

describe('BackToTop', async () => {
  const kit = await testKit();
  const set = backToTopSet(kit.theme, kit.icon('chevron-up'));

  test('a small button on lifted paper, the arrow up before "Top"', () => {
    const rest = variant(set, 'default');
    expect(rest.name).toBe('BackToTop');
    expect(rest.shadows?.[0]?.token).toBe('shadow.lift');
    expect(rest.children[0]?.name).toBe('Icon / chevron-up');
    expect(variant(set, 'focus').shadows).toHaveLength(3);
    expect(references(backToTopComponent, kit)[0]).toContain('data-visible');
  });
});
