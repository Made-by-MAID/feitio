import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { inputSet } from './text-input.ts';

describe('inputSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = inputSet(theme, icons.get('close') as Icon);
  const input = (state: string) =>
    (set.variants.find((v) => v.props[0] === state) as { design: FrameNode }).design
      .children[1] as FrameNode;

  test('label and field; the field fills the width and keeps the least height', () => {
    expect(set.variants).toHaveLength(4);
    expect(input('default')).toMatchObject({
      h: 'fill',
      minH: 42,
      stroke: { paint: { token: 'color.text' } },
    });
  });

  test('focus: the offset in the page colour, then the accent ring', () => {
    const focus = input('focus');
    expect(focus.halo).toMatchObject({ width: { value: 4 }, paint: { token: 'color.surface' } });
    expect(focus.shadows?.[0]?.value.spread).toBe(7);
  });

  test('error: red line and a message; disabled: raised ground, dashed', () => {
    expect(input('error').stroke?.paint.token).toBe('color.error');
    expect((set.variants[2] as { design: FrameNode }).design.children).toHaveLength(3);
    expect(input('disabled')).toMatchObject({
      fill: { token: 'color.surface-raised' },
      stroke: { style: 'dashed' },
    });
  });
});
