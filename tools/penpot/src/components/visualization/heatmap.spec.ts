import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { heatmapComponent, heatmapSet } from './heatmap.ts';
import { columnSpans, heatmapMarkup, heatmaps } from './heatmap-data.ts';

describe('heatmapSet', async () => {
  const { theme } = await feitioFixture();
  const set = heatmapSet(theme);
  const [intensity, states, values] = set.variants.map((v) => v.design) as [
    FrameNode,
    FrameNode,
    FrameNode,
  ];

  test('three representative heatmaps: the ink scale, states, a matrix', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual(['intensity', 'states', 'values']);
    expect(intensity).toMatchObject({ width: 360 });
  });

  test('squares of size.square, a third of the corners, the inset hairline; the scale in ink', () => {
    const grid = (intensity.children[0] as FrameNode).children[1] as FrameNode;
    const row = grid.children[1] as FrameNode;
    const [empty, low, mid, high] = ['0', '1', '2', '3'].map(
      (id) => row.children[heatmaps.intensity?.cells[0]?.indexOf(id) ?? 0] as FrameNode,
    );
    expect(empty).toMatchObject({
      width: 16,
      fill: { token: 'color.line' },
      stroke: { align: 'inner' },
    });
    expect(empty?.radius?.[0].value).toBe(2);
    expect(low?.fill?.token).toBeUndefined();
    expect(mid?.fill?.token).toBe('color.text-soft');
    expect(high?.fill?.token).toBe('color.text');
    const statesRow = ((states.children[0] as FrameNode).children[1] as FrameNode)
      .children[1] as FrameNode;
    expect((statesRow.children[2] as FrameNode).fill?.token).toBe('color.warn');
  });

  test('a month over its weeks; the row labels as wide as the widest', () => {
    const header = ((intensity.children[0] as FrameNode).children[1] as FrameNode)
      .children[0] as FrameNode;
    expect(header.children.map((c) => (c as FrameNode).width)).toEqual([76, 76]);
    const labels = (intensity.children[0] as FrameNode).children[0] as FrameNode;
    expect((labels.children[2] as FrameNode).children).toHaveLength(0);
  });

  test('the matrix: numbers on their shades, light on the dark ones, a dot when empty', () => {
    const table = values.children[0] as FrameNode;
    expect(table.fill?.token).toBe('color.line');
    const notes = table.children[1] as FrameNode;
    const [head, empty, mid] = notes.children as [FrameNode, FrameNode, FrameNode];
    expect((head.children[0] as TextNode).text).toBe('Notes');
    expect((empty.children[0] as TextNode).text).toBe('·');
    expect((mid.children[0] as TextNode).style.color.token).toBe('color.surface');
    const ideas = table.children[3] as FrameNode;
    expect(((ideas.children[2] as FrameNode).children[0] as TextNode).style.color.token).toBe(
      'color.text',
    );
    expect((states.children[2] as FrameNode).children).toHaveLength(4);
  });

  test('the HTML: a real table, its caption and legend', () => {
    expect(heatmapComponent.reference('heatmap', ['values'])).toContain('data-values');
    expect(heatmapComponent.reference('heatmap', [])).toContain(
      '<th scope="col" colspan="4"><span>Oct</span></th>',
    );
    expect(heatmapMarkup(heatmaps.states as never)).toContain('<th scope="row">Backup</th>');
  });

  test('columnSpans: a label runs over the unlabelled ones after it; an empty first one stands alone', () => {
    expect(columnSpans(['', 'a', '', 'b'])).toEqual([
      { label: '', span: 1 },
      { label: 'a', span: 2 },
      { label: 'b', span: 1 },
    ]);
  });
});
