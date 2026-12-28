import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { statusDotComponent, statusDotSet } from './status-dot.ts';

describe('statusDotSet', async () => {
  const { theme } = await feitioFixture();
  const set = statusDotSet(theme);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('four tones, pulsing or still', () => {
    expect(set.properties).toEqual(['Tone', 'Pulse']);
    expect(set.variants).toHaveLength(8);
  });

  test('a filled lamp in the tone, 0.55em, beside the bold word', () => {
    const dot = find('ok', 'no');
    const [lamp, word] = dot.children as [FrameNode, TextNode];
    expect(lamp).toMatchObject({ width: 11, height: 11, fill: { token: 'color.ok' } });
    expect(word.style).toMatchObject({ weight: 700, lineHeight: 1.6 });
    expect(dot.layout?.gap.token).toBe('space.2');
  });

  test('off is an empty ring, its room kept; a pulse is drawn mid-breath', () => {
    const lamp = find('off', 'yes').children[0] as FrameNode;
    expect(lamp.fill).toBeUndefined();
    expect(lamp).toMatchObject({ width: 7, margin: [2, 2, 2, 2], opacity: 0.4 });
    expect(lamp.stroke?.paint.token).toBe('color.text-soft');
  });

  test('the reference stops the pulse', () => {
    expect(statusDotComponent.reference('status-dot', ['error', 'yes'])).toContain(
      'data-tone="error" data-pulse',
    );
    expect(statusDotComponent.reference('status-dot', ['ok', 'no'])).not.toContain('opacity');
  });
});
