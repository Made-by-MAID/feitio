import { describe, expect, test } from 'bun:test';
import { join } from 'node:path';
import { feitioCore } from '../../../../test-support/feitio-fixture.ts';
import { loadKit } from './load-kit.ts';

describe('loadKit', () => {
  test("Feitio's tokens, the day theme and every icon", async () => {
    const { library, resolvedBySet, kit } = await loadKit(
      feitioCore,
      join(import.meta.dir, '..', '..', '..', '..', 'fonts'),
    );
    expect(library.sets.map((s) => s.name)).toContain('casa/night');
    expect(resolvedBySet.get('base')).toBe(resolvedBySet.get('casa/day'));
    expect(kit.theme.color('accent').token).toBe('color.accent');
    expect(kit.icon('check').name).toBe('check');
    expect(kit.icons.length).toBeGreaterThan(40);
    expect(() => kit.icon('nope')).toThrow('nope');
  });
});
