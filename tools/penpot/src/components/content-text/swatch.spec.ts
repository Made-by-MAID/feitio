import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { roles, swatchComponent, swatchSet } from './swatch.ts';

describe('swatchSet', async () => {
  const { theme } = await feitioFixture();
  const set = swatchSet(theme);

  test('one 1em square per role, its fill bound to the role, in an ink line', () => {
    expect(set.variants).toHaveLength(roles.length);
    const ok = set.variants.find((v) => v.props[0] === 'ok')?.design as FrameNode;
    expect(ok).toMatchObject({ width: 18, height: 18, fill: { token: 'color.ok' } });
    expect(ok.stroke?.paint.token).toBe('color.text');
    expect(swatchComponent.reference('swatch', ['ok'])).toContain('data-role="ok"');
  });
});
