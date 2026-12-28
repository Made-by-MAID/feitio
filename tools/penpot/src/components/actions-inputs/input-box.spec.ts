import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import { ch, focusRing, inputBox, lineRoom } from './input-box.ts';
import { smallButton } from './small-button.ts';

describe('the shared pieces', async () => {
  const { theme } = await feitioFixture();

  test('inputBox: a field’s least height less its line, the inset bound to space.3', () => {
    const box = inputBox(theme, 'box', []);
    expect(box).toMatchObject({
      minH: 42,
      fill: { token: 'color.surface-top' },
      stroke: { align: 'outer' },
    });
    expect(box.layout?.padding[3].token).toBe('space.3');
  });

  test('focusRing: the offset in the page colour and the accent beyond; with no offset, only the accent', () => {
    expect(focusRing(theme)).toMatchObject({ halo: { width: { value: 4 } } });
    expect(focusRing(theme).shadows?.[0]?.value.spread).toBe(7);
    expect(focusRing(theme, 0, 0).halo).toBeUndefined();
  });

  test('ch and lineRoom', () => {
    expect(ch(20)).toBe(10.5);
    expect(lineRoom(theme, [0, 0, 0, 8])).toEqual([1, 1, 1, 9]);
  });

  test('smallButton: primary in orange, disabled dashed and soft', () => {
    expect(smallButton(theme, 'Send', { primary: true }).fill?.token).toBe('color.accent');
    expect(smallButton(theme, 'Send', { disabled: true }).stroke?.style).toBe('dashed');
    expect(smallButton(theme, 'Send').minH).toBe(30);
  });
});
