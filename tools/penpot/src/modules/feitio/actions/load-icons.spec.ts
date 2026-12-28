import { describe, expect, test } from 'bun:test';
import { loadIcons } from './load-icons.ts';

describe('loadIcons', () => {
  test("reads Feitio's icon files by name", async () => {
    const [check] = await loadIcons(`${import.meta.dir}/../../../../../../packages/core/icons`, [
      'check',
    ]);
    expect(check?.name).toBe('check');
    expect(check?.paths.length).toBe(2);
  });
});
