import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { EllipseNode, FrameNode, PathNode, TextNode } from '../../modules/design/data/node.ts';
import { degreeOf, networkGraphComponent, networkGraphSet, radiusOf } from './network-graph.ts';

describe('networkGraphSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = networkGraphSet(theme, icons);
  const [rest, picked, focus] = set.variants.map((v) => v.design) as [
    FrameNode,
    FrameNode,
    FrameNode,
  ];
  const drawingOf = (g: FrameNode) => (g.children[0] as FrameNode).children[0] as FrameNode;

  test('at rest, one picked, the canvas focused', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual(['default', 'picked', 'focus']);
  });

  test('the stage: a soft line, the drawing behind the zoom in the corner; the foot below', () => {
    const stage = rest.children[0] as FrameNode;
    expect(stage).toMatchObject({
      width: 638,
      height: 286,
      stroke: { paint: { token: 'color.line' } },
    });
    expect(stage.layout?.justify).toBe('end');
    expect(drawingOf(rest).pinBottom).toBe(true);
    const zoom = stage.children[1] as FrameNode;
    expect(zoom.children.map((b) => b.key)).toEqual(['in', 'out', 'fit']);
    expect(((zoom.children[0] as FrameNode).children[0] as FrameNode).instanceOf).toBe('icon/plus');
    const foot = rest.children[1] as FrameNode;
    expect(foot.layout?.justify).toBe('space-between');
    expect(((foot.children[0] as FrameNode).children[0] as FrameNode).children[0]).toMatchObject({
      kind: 'ellipse',
      fill: { token: 'color.group-1' },
    });
  });

  test('dots sized by their links, in their group colour; the hubs named', () => {
    expect(degreeOf('MAID')).toBe(5);
    expect(radiusOf('MAID')).toBeCloseTo(6.4);
    const drawing = drawingOf(rest);
    const dot = drawing.children.find((c) => c.key === 'dot-MAID') as EllipseNode;
    expect(dot).toMatchObject({ width: 12.8, fill: { token: 'color.group-2' } });
    const names = drawing.children.filter((c) => c.kind === 'text') as TextNode[];
    expect(names.map((n) => n.text).sort()).toEqual(['Feitio', 'MAID']);
    const dashed = drawing.children.filter(
      (c) => c.kind === 'path' && (c as PathNode).stroke?.style === 'dashed',
    );
    expect(dashed).toHaveLength(1);
  });

  test('picked: its links in ink, the rest dimmed, a ring, its neighbours named', () => {
    const drawing = drawingOf(picked);
    const inked = drawing.children.filter(
      (c) => c.kind === 'path' && (c as PathNode).stroke?.paint.token === 'color.text',
    );
    expect(inked).toHaveLength(5);
    expect((drawing.children.find((c) => c.key === 'dot-Icons') as EllipseNode).opacity).toBe(0.2);
    expect(drawing.children.find((c) => c.key === 'picked')).toMatchObject({
      stroke: { paint: { token: 'color.text' } },
    });
    expect(drawing.children.filter((c) => c.kind === 'text')).toHaveLength(6);
  });

  test('focused: the accent inside the canvas and around the node the keyboard is on', () => {
    const drawing = drawingOf(focus);
    expect(drawing.stroke).toMatchObject({ align: 'inner', paint: { token: 'color.accent' } });
    expect(drawing.children.find((c) => c.key === 'focused')).toBeDefined();
  });

  test('the HTML: the stage, the zoom, the legend, the switch', () => {
    expect(networkGraphComponent.reference('network-graph', [])).toContain('data-zoom="fit"');
    expect(networkGraphComponent.reference('network-graph', ['focus'])).toContain(
      'calc(var(--feitio-focus-width) * -1)',
    );
  });
});
