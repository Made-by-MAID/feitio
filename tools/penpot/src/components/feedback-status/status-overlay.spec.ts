import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, PathNode, TextNode } from '../../modules/design/data/node.ts';
import { statusOverlayComponent, statusOverlaySet } from './status-overlay.ts';

describe('statusOverlaySet', async () => {
  const { theme } = await feitioFixture();
  const set = statusOverlaySet(theme);
  const [idle, loading, ok, error] = set.variants.map((v) => v.design) as FrameNode[];

  test('idle: only the container, its paper and line', () => {
    expect(idle?.children).toHaveLength(1);
    expect(idle).toMatchObject({ width: 318, height: 158, fill: { token: 'color.surface-top' } });
  });

  test('over it, the paper at 72%, the drawing and the word centred', () => {
    const status = loading?.children[1] as FrameNode;
    expect(status).toMatchObject({ width: 318, height: 158 });
    expect(status.fill?.value.opacity).toBeCloseTo(0.72);
    expect(status.layout).toMatchObject({ align: 'center', justify: 'center' });
    expect((status.children[1] as TextNode).text).toBe('Saving…');
  });

  test('the strokes: loading in ink (each arc cut short), the check in moss, the X in wine', () => {
    const strokes = (design: FrameNode | undefined) =>
      (((design as FrameNode).children[1] as FrameNode).children[0] as FrameNode)
        .children as PathNode[];
    expect(strokes(loading)[0]?.stroke).toMatchObject({
      paint: { token: 'color.text' },
      width: { value: 2.2 },
    });
    expect(strokes(ok)[0]?.stroke?.paint.token).toBe('color.ok');
    expect(strokes(error)).toHaveLength(2);
  });

  test('the HTML: the state on the host, the animations stopped where they rest', () => {
    const html = statusOverlayComponent.reference('status-overlay', ['ok']) ?? '';
    expect(html).toContain('data-state="ok"');
    expect(html).toContain('stroke-dashoffset: 0');
    expect(statusOverlayComponent.reference('status-overlay', [])).not.toContain('data-state');
  });
});
