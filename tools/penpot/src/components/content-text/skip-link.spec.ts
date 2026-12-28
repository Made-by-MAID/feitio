import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { skipLinkComponent, skipLinkSet } from './skip-link.ts';

describe('skipLinkSet', async () => {
  const { theme } = await feitioFixture();

  test('its one visible state: focused, on top paper with the ink line and the focus ring', () => {
    const link = skipLinkSet(theme).variants[0]?.design as FrameNode;
    expect(link.layout?.padding.map((p) => p.token)).toEqual([
      'space.2',
      'space.3',
      'space.2',
      'space.3',
    ]);
    expect(link).toMatchObject({
      fill: { token: 'color.surface-top' },
      halo: { paint: { token: 'color.surface' } },
    });
    expect(link.shadows?.[0]?.value.spread).toBe(7);
    expect(skipLinkComponent.reference('skip-link', ['focus'])).toContain('outline-offset');
  });
});
