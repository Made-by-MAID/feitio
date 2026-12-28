import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, RectNode, TextNode } from '../../modules/design/data/node.ts';
import { progressBarComponent, progressBarSet } from './progress-bar.ts';

describe('progressBarSet', async () => {
  const { theme } = await feitioFixture();
  const set = progressBarSet(theme);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('three kinds × four tones × two sizes', () => {
    expect(set.properties).toEqual(['Kind', 'Tone', 'Size']);
    expect(set.variants).toHaveLength(24);
  });

  test('the words, then the rail: a soft track, space.2 high (1.5 space.1 when small), the fill in its tone', () => {
    const bar = find('progress', 'ok', 'medium');
    const rail = bar.children[1] as FrameNode;
    expect(rail).toMatchObject({
      height: 8,
      width: 320,
      clip: true,
      fill: { token: 'color.line' },
    });
    expect(rail.children[0]).toMatchObject({ width: 192, fill: { token: 'color.ok' } });
    expect((find('progress', 'ink', 'small').children[1] as FrameNode).height).toBe(6);
    expect(
      ((find('progress', 'ink', 'small').children[1] as FrameNode).children[0] as RectNode).fill
        .token,
    ).toBe('color.text');
  });

  test('unknown: a quarter of the rail, a third in', () => {
    const piece = (find('unknown', 'ink', 'medium').children[1] as FrameNode)
      .children[0] as RectNode;
    expect(piece).toMatchObject({ width: 80, at: { x: 96, y: 0 } });
  });

  test('value: the name in its narrow column, the rail, the number at least 3em', () => {
    const [label, rail, number] = find('value', 'warn', 'medium').children as [
      TextNode,
      FrameNode,
      FrameNode,
    ];
    expect(label.width).toBe(160);
    expect(rail.width).toBe(160);
    expect(number.minW).toBe(48);
    expect((number.children[0] as TextNode).text).toBe('0.81');
  });

  test('the HTML: role, tone, size, unknown at rest', () => {
    expect(progressBarComponent.reference('progress-bar', ['value', 'ok', 'small'])).toContain(
      'role="meter" aria-label="Hacker News" data-variant="value" data-tone="ok" data-size="small"',
    );
    expect(progressBarComponent.reference('progress-bar', ['unknown', 'ink', 'medium'])).toContain(
      'data-state="unknown"',
    );
    expect(progressBarComponent.reference('progress-bar', [])).toContain('width="60%"');
  });
});
