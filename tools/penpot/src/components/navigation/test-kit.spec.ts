import { describe, expect, test } from 'bun:test';
import { tabListSet } from './tab-list.ts';
import { child, testKit, variant } from './test-kit.ts';

describe('the test kit', async () => {
  const kit = await testKit();

  test('finds an icon, a variant and a child, and says which one is missing', () => {
    expect(kit.icon('menu').name).toBe('menu');
    expect(() => kit.icon('no-such-icon')).toThrow('no-such-icon');
    const set = tabListSet(kit.theme);
    expect(child(variant(set, 'yes'), 'posts').name).toBe('Posts');
    expect(() => variant(set, 'maybe')).toThrow('maybe');
    expect(() => child(variant(set, 'yes'), 'nothing')).toThrow('nothing');
  });
});
