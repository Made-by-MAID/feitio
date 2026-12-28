import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import { focusRing } from './focus-ring.ts';

describe('focusRing', async () => {
  const { theme } = await feitioFixture();

  test('on a lined board: the page colour over line and offset, the accent beyond', () => {
    const ring = focusRing(theme, true);
    expect(ring.halo).toMatchObject({ width: { value: 4 }, paint: { token: 'color.surface' } });
    expect(ring.shadows?.[0]?.value.spread).toBe(7);
  });

  test('no line and no offset: the accent as a line of focus.width', () => {
    const ring = focusRing(theme, false, 0);
    expect(ring.halo).toBeUndefined();
    expect(ring.stroke).toMatchObject({
      width: { token: 'focus.width' },
      paint: { token: 'color.accent' },
    });
  });

  test('no line, an offset: the page colour fills the offset', () => {
    expect(focusRing(theme, false).halo?.width.value).toBe(3);
  });
});
