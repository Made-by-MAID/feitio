import { describe, expect, test } from 'bun:test';
import type { FrameNode, PathNode, TextNode } from '../data/node.ts';
import { scaleDesign } from './scale-design.ts';

const ink = { value: { hex: '#000000', opacity: 1 }, token: 'color.text' };
const px = (value: number, token?: string) => (token ? { value, token } : { value });
const label: TextNode = {
  kind: 'text',
  key: 'label',
  name: 'label',
  text: 'Save',
  h: 'auto',
  v: 'auto',
  margin: [1, 0, 0, 0],
  style: {
    family: 'F',
    weight: 700,
    size: 16,
    lineHeight: 1.2,
    letterSpacing: 1,
    color: ink,
    typography: 'typography.x',
  },
};
const path: PathNode = {
  kind: 'path',
  key: 'p',
  name: 'p',
  d: 'M0 0L2 2',
  h: 'fix',
  v: 'fix',
  width: 2,
  height: 2,
  at: { x: 1, y: 1 },
  stroke: { paint: ink, width: px(1), style: 'solid', align: 'center' },
};
const button: FrameNode = {
  kind: 'frame',
  key: 'b',
  name: 'b',
  h: 'auto',
  v: 'auto',
  minH: 40,
  stroke: { paint: ink, width: px(1, 'border.width'), style: 'solid', align: 'outer' },
  halo: { paint: ink, width: px(2), style: 'solid', align: 'outer' },
  radius: [px(6, 'radius.a'), px(6), px(6), px(6)],
  shadows: [{ value: { x: 5, y: 6, blur: 0, spread: 1, color: ink.value }, token: 'shadow.lift' }],
  layout: {
    dir: 'row',
    gap: px(8, 'space.2'),
    crossGap: px(2),
    padding: [px(4), px(4), px(4), px(4)],
    align: 'center',
    justify: 'center',
  },
  children: [
    label,
    path,
    { kind: 'ellipse', key: 'e', name: 'e', h: 'fix', v: 'fix', width: 8, height: 8, fill: ink },
    {
      kind: 'rect',
      key: 'r',
      name: 'r',
      h: 'fix',
      v: 'fix',
      width: 1,
      height: 1,
      fill: ink,
      radius: [px(1), px(1), px(1), px(1)],
    },
  ],
};

describe('scaleDesign', () => {
  const big = scaleDesign(button, 3) as FrameNode;

  test('a board: sizes, line, halo, corners, shadow, gap and padding three times larger, unbound', () => {
    expect(big).toMatchObject({
      minH: 120,
      stroke: { width: { value: 3 } },
      halo: { width: { value: 6 } },
      radius: [{ value: 18 }, { value: 18 }, { value: 18 }, { value: 18 }],
    });
    expect(big.shadows?.[0]).toEqual({
      value: { x: 15, y: 18, blur: 0, spread: 3, color: ink.value },
    });
    expect(big.layout?.gap).toEqual({ value: 24 });
    expect(big.layout?.crossGap).toEqual({ value: 6 });
    expect(big.layout?.padding[0]).toEqual({ value: 12 });
    expect(big.touched).toContain('geometry-group');
  });

  test('its texts, paths and shapes scale too', () => {
    const [text, line, dot, rect] = big.children as [TextNode, PathNode, FrameNode, FrameNode];
    expect(text.style).toMatchObject({ size: 48, letterSpacing: 3, typography: undefined });
    expect(text.margin).toEqual([3, 0, 0, 0]);
    expect(line).toMatchObject({
      d: 'M0 0L6 6',
      at: { x: 3, y: 3 },
      width: 6,
      stroke: { width: { value: 3 } },
    });
    expect(dot).toMatchObject({ width: 24, touched: ['geometry-group'] });
    expect(rect.radius?.[0]).toEqual({ value: 3 });
  });

  test('a board without line, corners, shadow or layout keeps having none', () => {
    const bare = scaleDesign(
      { kind: 'frame', key: 'x', name: 'x', h: 'fix', v: 'fix', width: 1, height: 1, children: [] },
      2,
    ) as FrameNode;
    expect(bare).not.toHaveProperty('stroke');
    expect(bare).not.toHaveProperty('layout');
    expect((scaleDesign({ ...path, stroke: undefined }, 2) as PathNode).stroke).toBeUndefined();
    expect(
      scaleDesign({ kind: 'rect', key: 'r', name: 'r', h: 'fix', v: 'fix', fill: ink }, 2),
    ).not.toHaveProperty('radius');
  });
});
