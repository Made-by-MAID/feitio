import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { statCardComponent, statCardSet } from './stat-card.ts';

describe('statCardSet', async () => {
  const { theme } = await feitioFixture();
  const set = statCardSet(theme);
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;

  test('seven states', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual([
      'neutral',
      'better',
      'worse',
      'goal',
      'hover',
      'focus',
      'loading',
    ]);
  });

  test('the paper: a soft line, space.3 by space.4; the label soft, the number h1 heavy on a line of 1', () => {
    const card = find('neutral');
    expect(card).toMatchObject({ width: 258, stroke: { paint: { token: 'color.line' } } });
    expect(card.layout?.padding.map((p) => p.token)).toEqual([
      'space.3',
      'space.4',
      'space.3',
      'space.4',
    ]);
    const [label, value, change] = card.children as [TextNode, FrameNode, TextNode];
    expect(label.style.color.token).toBe('color.text-soft');
    expect((value.children[0] as TextNode).style).toMatchObject({
      size: 44,
      weight: 800,
      lineHeight: 1,
    });
    expect((value.children[1] as TextNode).text).toBe('of 8');
    expect(change.style.color.token).toBe('color.text-soft');
  });

  test('the trend in moss or wine; a goal is a bar', () => {
    expect((find('better').children[2] as TextNode).style.color.token).toBe('color.ok');
    expect((find('worse').children[2] as TextNode).style.color.token).toBe('color.error');
    expect(find('goal').children[2]).toMatchObject({ key: 'rail', width: 210 });
  });

  test('a link lifts under the pointer, its line in ink; focused, the ring', () => {
    expect(find('hover').shadows?.[0]?.token).toBe('shadow.lift');
    expect(find('hover').stroke?.paint.token).toBe('color.text');
    expect(find('focus').halo).toBeDefined();
  });

  test('loading: three bones, the number’s as tall as h1', () => {
    const bones = find('loading').children as FrameNode[];
    expect(bones.map((b) => b.height)).toEqual([16, 44, 16]);
    expect(bones.map((b) => b.width)).toEqual([126, 63, 147]);
  });

  test('the HTML', () => {
    expect(statCardComponent.reference('stat-card', ['hover'])).toContain('<a class="feitio-stat"');
    expect(statCardComponent.reference('stat-card', ['focus'])).toContain('outline-offset');
    expect(statCardComponent.reference('stat-card', ['better'])).toContain('data-trend="better"');
    expect(statCardComponent.reference('stat-card', ['goal'])).toContain('feitio-progress');
    expect(statCardComponent.reference('stat-card', ['loading'])).toContain('data-state="loading"');
    expect(statCardComponent.reference('stat-card', [])).toContain('<div class="feitio-stat"');
  });
});
