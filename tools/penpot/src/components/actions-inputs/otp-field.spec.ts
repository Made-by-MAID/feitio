import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { otpFieldComponent, otpFieldSet } from './otp-field.ts';

describe('otpFieldSet', async () => {
  const { theme } = await feitioFixture();
  const set = otpFieldSet(theme);
  const boxes = (state: string) =>
    (set.variants.find((v) => v.props[0] === state) as { design: FrameNode }).design
      .children as FrameNode[];

  test('six boxes of 48 by 60, line included', () => {
    expect(boxes('empty')).toHaveLength(6);
    expect(boxes('empty')[0]).toMatchObject({ width: 46, height: 58 });
  });

  test('typing: the next box takes the ring, 1px from its line', () => {
    expect(boxes('focus')[3]?.shadows?.[0]?.value.spread).toBe(5);
    expect(boxes('focus')[2]?.shadows).toBeUndefined();
  });

  test('wrong: every line doubled in wine; disabled: raised and dashed', () => {
    expect(boxes('error')[0]?.stroke).toMatchObject({ width: { value: 2 }, align: 'center' });
    expect(boxes('disabled')[0]).toMatchObject({
      fill: { token: 'color.surface-raised' },
      stroke: { style: 'dashed' },
    });
    expect(otpFieldComponent.reference('otp-field', ['focus'])).toContain('outline-offset');
  });
});
