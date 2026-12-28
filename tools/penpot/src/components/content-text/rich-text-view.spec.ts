import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { richTextViewComponent, richTextViewSet } from './rich-text-view.ts';

describe('richTextViewSet', async () => {
  const { theme } = await feitioFixture();
  const [paper, plain] = richTextViewSet(theme).variants.map((v) => v.design as FrameNode) as [
    FrameNode,
    FrameNode,
  ];

  test('on raised paper, or plain: no paper, no padding', () => {
    expect(paper.fill?.token).toBe('color.surface-raised');
    expect(paper.layout?.padding.map((p) => p.token)).toEqual([
      'space.3',
      'space.4',
      'space.3',
      'space.4',
    ]);
    expect(plain.fill).toBeUndefined();
    expect(plain.width).toBe(432);
  });

  test('bold, links underlined in the text orange, a disc before each item', () => {
    const runs = (paper.children[0] as FrameNode).children as TextNode[];
    expect(runs[1]?.style.weight).toBe(700);
    const second = (paper.children[1] as FrameNode).children[1] as FrameNode;
    expect((second.children[0] as FrameNode).children[0]?.kind).toBe('ellipse');
    const link = ((second.children[1] as FrameNode).children as TextNode[])[1];
    expect(link?.style).toMatchObject({ underline: true, color: { token: 'color.accent-strong' } });
    expect(richTextViewComponent.reference('rich-text-view', ['plain'])).toContain(
      'data-variant="plain"',
    );
  });
});
