import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { fieldsetComponent, fieldsetSet } from './fieldset.ts';
import { radioCardSet } from './radio-card.ts';
import { radio } from './radio-control.ts';
import { radiosComponent, radiosSet } from './radios.ts';
import { switchComponent, switchSet } from './switch.ts';

describe('Fieldset, Radios and Switch', async () => {
  const { theme, icons } = await feitioFixture();
  const close = icons.get('close') as Icon;

  test('Fieldset: legend, hint and group space-3 apart, the error space-2 under the group', () => {
    const full = fieldsetSet(theme, close).variants[3]?.design as FrameNode;
    expect(full.children.map((c) => c.key)).toEqual(['legend', 'hint', 'choices', 'error']);
    expect(full.children.map((c) => c.margin?.[0] ?? 0)).toEqual([0, 16, 16, 8]);
    expect(fieldsetComponent.reference('fieldset', ['no', 'yes'])).toContain('aria-invalid="true"');
  });

  test('Radios: Chrome’s circle, the ink ring and dot when chosen; the ring on focus', () => {
    expect(radio(theme, true, 'default').children).toHaveLength(1);
    expect(radio(theme, false, 'default').stroke?.paint.value.hex).toBe('#767676');
    expect(radio(theme, false, 'disabled').opacity).toBe(0.4);
    const set = radiosSet(theme, close);
    const focus = set.variants.find((v) => v.props[0] === 'focus')?.design as FrameNode;
    const high = (focus.children[1] as FrameNode).children[1] as FrameNode;
    expect((high.children[0] as FrameNode).shadows?.[0]?.value.spread).toBe(6);
    expect(radiosComponent.reference('radios', ['disabled'])).toContain('disabled>Urgent');
  });

  test('Radio card: the line soft, in ink and lifted when chosen, dashed with no paper when disabled', () => {
    const cards = radioCardSet(theme).variants.map((v) => v.design as FrameNode);
    expect(cards[0]?.stroke?.paint.token).toBe('color.line');
    expect(cards[1]?.stroke?.paint.token).toBe('color.text-soft');
    expect(cards[2]?.shadows?.[0]?.token).toBe('shadow.lift');
    expect(cards[4]).toMatchObject({ stroke: { style: 'dashed' } });
    expect(cards[4]?.fill).toBeUndefined();
    expect(radiosComponent.reference('radio-card', ['hover'])).toContain('text-soft');
  });

  test('Switch: the knob slides and turns paper when on; dashed when disabled', () => {
    const set = switchSet(theme);
    const track = (i: number) =>
      (set.variants[i] as { design: FrameNode }).design.children[0] as FrameNode;
    expect(track(0).children[0]?.at?.x).toBe(2);
    expect(track(3).children[0]?.at?.x).toBe(22);
    expect(track(3).fill?.token).toBe('color.text');
    expect(track(5).stroke?.style).toBe('dashed');
    expect(switchComponent.reference('switch', ['yes', 'focus'])).toContain('checked style=');
  });
});
