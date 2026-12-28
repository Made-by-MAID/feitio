import { describe, expect, test } from 'bun:test';
import { join } from 'node:path';
import { loadDrafts } from './load-drafts.ts';

describe('loadDrafts', () => {
  test("reads every component page of Feitio's docs", async () => {
    const drafts = await loadDrafts(
      join(import.meta.dir, '..', '..', '..', '..', '..', '..', 'apps', 'docs', 'src', 'content'),
    );
    expect(drafts.length).toBeGreaterThan(90);
    expect(drafts.find((d) => d.name === 'Button')?.lede.en).toContain('button');
  });
});
