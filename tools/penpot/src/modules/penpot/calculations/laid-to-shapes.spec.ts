import { describe, expect, test } from 'bun:test';
import type { FrameNode, Laid, PathNode, TextNode } from '../../design/data/node.ts';
import { rootId, type ShapeContext } from '../data/shape.ts';
import { laidToShapes } from './laid-to-shapes.ts';

const ink = { value: { hex: '#2d211a', opacity: 1 }, token: 'color.text' };
const ctx: ShapeContext = {
  fileId: 'file',
  fontIds: new Map([['Alegreya Sans', 'custom-1']]),
  shapeId: (path) => path.join('/'),
  shapeIdIn: (fileId, path) => `${fileId}:${path.join('/')}`,
  component: (key) => ({ id: `component:${key}`, fileId: 'lib', mainPath: ['icons', key] }),
};
const px = (value: number, token?: string) => (token ? { value, token } : { value });

const label: TextNode = {
  kind: 'text',
  key: 'label',
  name: 'Label',
  text: 'Salvar',
  h: 'auto',
  v: 'auto',
  style: {
    family: 'Alegreya Sans',
    weight: 700,
    size: 16,
    lineHeight: 1.2,
    letterSpacing: 0,
    color: ink,
    typography: 'typography.ui-small-bold',
  },
};
const path: PathNode = {
  kind: 'path',
  key: 'p0',
  name: 'p0',
  d: 'M0 0L2 2',
  h: 'fix',
  v: 'fix',
  width: 2,
  height: 2,
  stroke: { paint: ink, width: px(1.5), style: 'solid', align: 'center', cap: 'round' },
  touched: ['stroke-group'],
};
const icon: FrameNode = {
  kind: 'frame',
  key: 'icon',
  name: 'Icon',
  h: 'fix',
  v: 'fix',
  children: [path],
  instanceOf: 'check',
};
const button: FrameNode = {
  kind: 'frame',
  key: 'button',
  name: 'Button',
  h: 'auto',
  v: 'auto',
  minH: 42,
  fill: { value: { hex: '#fdfaf3', opacity: 1 }, token: 'color.surface-top' },
  stroke: { paint: ink, width: px(1, 'border.width'), style: 'solid', align: 'outer' },
  radius: [
    px(6, 'radius.top-left'),
    px(10, 'radius.top-right'),
    px(6, 'radius.bottom-right'),
    px(8, 'radius.bottom-left'),
  ],
  layout: {
    dir: 'row',
    gap: px(8, 'space.2'),
    padding: [px(12, 'control.padding-block'), px(21.6), px(12), px(21.6)],
    align: 'center',
    justify: 'center',
  },
  children: [icon, label],
};
const laid: Laid = {
  node: button,
  box: { x: 0, y: 0, w: 100, h: 44 },
  children: [
    {
      node: icon,
      box: { x: 22, y: 13, w: 18, h: 18 },
      children: [{ node: path, box: { x: 25, y: 16, w: 2, h: 2 }, children: [] }],
    },
    { node: label, box: { x: 48, y: 12, w: 40, h: 20 }, children: [], lines: ['Salvar'] },
  ],
};

describe('laidToShapes', () => {
  const shapes = laidToShapes(
    laid,
    ['page', 'button'],
    { parentId: rootId, frameId: rootId, inLayout: false },
    ctx,
    {
      componentId: 'c1',
      variantId: 'set',
      variantName: 'primary, small',
    },
  );
  const [board, iconShape, pathShape, text] = shapes;

  test('parents come before their children; a flex board lists its children from the last one', () => {
    expect(shapes.map((s) => s.id)).toEqual([
      'page/button',
      'page/button/icon',
      'page/button/icon/p0',
      'page/button/label',
    ]);
    expect(board?.shapes).toEqual(['page/button/label', 'page/button/icon']);
    expect(iconShape?.parentId).toBe('page/button');
    expect(pathShape?.frameId).toBe('page/button/icon');
  });

  test('the board: auto layout, fills, outer stroke, corners and every token it is bound to', () => {
    expect(board).toMatchObject({
      type: 'frame',
      layout: 'flex',
      layoutFlexDir: 'row',
      layoutGap: { rowGap: 8, columnGap: 8 },
      layoutPadding: { p1: 12, p2: 21.6, p3: 12, p4: 21.6 },
      layoutAlignItems: 'center',
      layoutJustifyContent: 'center',
      layoutItemHSizing: 'auto',
      layoutItemMinH: 42,
      r2: 10,
      fills: [{ fillColor: '#fdfaf3', fillOpacity: 1 }],
      strokes: [
        {
          strokeColor: '#2d211a',
          strokeOpacity: 1,
          strokeWidth: 1,
          strokeAlignment: 'outer',
          strokeStyle: 'solid',
        },
      ],
      appliedTokens: {
        fill: 'color.surface-top',
        strokeColor: 'color.text',
        strokeWidthTop: 'border.width',
        strokeWidthLeft: 'border.width',
        r1: 'radius.top-left',
        r4: 'radius.bottom-left',
        columnGap: 'space.2',
        p1: 'control.padding-block',
      },
    });
    expect(board?.appliedTokens).not.toHaveProperty('p2');
  });

  test('the main instance of a variant', () => {
    expect(board).toMatchObject({
      componentId: 'c1',
      componentFile: 'file',
      componentRoot: true,
      mainInstance: true,
      variantId: 'set',
      variantName: 'primary, small',
    });
  });

  test('an instance copies its main: the root names the component, each shape below its main shape', () => {
    expect(iconShape).toMatchObject({
      componentId: 'component:check',
      componentRoot: true,
      shapeRef: 'lib:icons/check',
    });
    expect(pathShape).toMatchObject({ shapeRef: 'lib:icons/check/p0', touched: ['stroke-group'] });
    expect(pathShape).not.toHaveProperty('componentId');
  });

  test('a path is moved to where it sits on the page, and scales with its board', () => {
    expect(pathShape).toMatchObject({
      type: 'path',
      content: 'M25 16L27 18',
      constraintsH: 'scale',
      strokes: [{ strokeCapStart: 'round', strokeCapEnd: 'round' }],
    });
  });

  test('a text: grows with its words, in the team font, bound to its typography and colour', () => {
    expect(text).toMatchObject({
      type: 'text',
      growType: 'auto-width',
      appliedTokens: { typography: 'typography.ui-small-bold', fill: 'color.text' },
    });
    const paragraph = (
      (text as unknown as { content: unknown }).content as {
        children: { children: Record<string, unknown>[] }[];
      }
    ).children[0]?.children[0];
    expect(paragraph).toMatchObject({
      fontId: 'custom-1',
      fontVariantId: 'normal-700',
      fontSize: '16',
      lineHeight: '1.2',
    });
  });

  test('a text in a family Penpot does not have is an error', () => {
    const odd: Laid = {
      node: { ...label, style: { ...label.style, family: 'Mono' } },
      box: laid.box,
      children: [],
    };
    expect(() =>
      laidToShapes(odd, ['x'], { parentId: rootId, frameId: rootId, inLayout: false }, ctx),
    ).toThrow('Mono');
  });

  test('a least size the board ends at becomes a fixed size; margins, pins, a halo and an inset shadow', () => {
    const shadow = {
      x: 0,
      y: -1,
      blur: 0,
      spread: 0,
      color: { hex: '#000000', opacity: 0.1 },
      inset: true,
    };
    const pinned: FrameNode = {
      kind: 'frame',
      key: 'bar',
      name: 'bar',
      h: 'fill',
      v: 'fix',
      height: 3,
      pinBottom: true,
      margin: [1, 2, 3, 4],
      children: [],
    };
    const field: FrameNode = {
      kind: 'frame',
      key: 'field',
      name: 'field',
      h: 'auto',
      v: 'auto',
      minH: 42,
      minW: 10,
      stroke: { paint: ink, width: px(1), style: 'solid', align: 'outer' },
      halo: { paint: ink, width: px(4), style: 'solid', align: 'outer' },
      shadows: [{ value: shadow }, { value: shadow, token: 'shadow.lift' }],
      layout: {
        dir: 'column',
        gap: px(4),
        crossGap: px(2, 'space.1'),
        padding: [px(0), px(0), px(0), px(0)],
        align: 'start',
        justify: 'start',
      },
      children: [pinned],
    };
    const tree: Laid = {
      node: field,
      box: { x: 0, y: 0, w: 80, h: 42 },
      children: [{ node: pinned, box: { x: 0, y: 39, w: 80, h: 3 }, children: [] }],
    };
    const [board, bar] = laidToShapes(
      tree,
      ['f'],
      { parentId: rootId, frameId: rootId, inLayout: false },
      ctx,
    );
    expect(board).toMatchObject({
      layoutItemVSizing: 'fix',
      layoutItemHSizing: 'auto',
      layoutGap: { rowGap: 4, columnGap: 2 },
    });
    expect(board?.strokes).toHaveLength(2);
    expect(
      ((board as unknown as { shadow: { style: string }[] }).shadow[0] as { style: string }).style,
    ).toBe('inner-shadow');
    expect(board?.appliedTokens).toEqual({ strokeColor: 'color.text', columnGap: 'space.1' });
    expect(bar).toMatchObject({
      layoutItemAbsolute: true,
      constraintsV: 'bottom',
      layoutItemMarginType: 'multiple',
      layoutItemMargin: { m1: 1, m2: 2, m3: 3, m4: 4 },
    });
  });

  test('ellipses and rects, with their fills and corners bound', () => {
    const dot = {
      kind: 'ellipse' as const,
      key: 'dot',
      name: 'dot',
      h: 'fix' as const,
      v: 'fix' as const,
      fill: ink,
    };
    const bar = {
      kind: 'rect' as const,
      key: 'bar',
      name: 'bar',
      h: 'fix' as const,
      v: 'fix' as const,
      fill: ink,
      radius: [px(2, 'radius.top-left'), px(2), px(2), px(2)] as const,
    };
    const [e] = laidToShapes(
      { node: dot, box: { x: 0, y: 0, w: 8, h: 8 }, children: [] },
      ['d'],
      { parentId: rootId, frameId: rootId, inLayout: true },
      ctx,
    );
    const [r] = laidToShapes(
      { node: bar, box: { x: 0, y: 0, w: 8, h: 3 }, children: [] },
      ['r'],
      { parentId: rootId, frameId: rootId, inLayout: false },
      ctx,
    );
    expect(e).toMatchObject({
      type: 'circle',
      appliedTokens: { fill: 'color.text' },
      layoutItemHSizing: 'fix',
    });
    expect(r).toMatchObject({
      type: 'rect',
      r1: 2,
      appliedTokens: { fill: 'color.text', r1: 'radius.top-left' },
    });
  });

  test('a text with a fixed width wraps and grows down; with a fixed height it is fixed', () => {
    const wrap: TextNode = { ...label, h: 'fill' };
    const fixed: TextNode = {
      ...label,
      h: 'fix',
      v: 'fix',
      style: { ...label.style, italic: true, underline: true },
    };
    const [a] = laidToShapes(
      { node: wrap, box: laid.box, children: [] },
      ['a'],
      { parentId: rootId, frameId: rootId, inLayout: true },
      ctx,
    );
    const [b] = laidToShapes(
      { node: fixed, box: laid.box, children: [] },
      ['b'],
      { parentId: rootId, frameId: rootId, inLayout: true },
      ctx,
    );
    expect(a?.growType).toBe('auto-height');
    expect(b?.growType).toBe('fixed');
    expect(JSON.stringify(b?.content)).toContain('"fontVariantId":"italic-700"');
    expect(JSON.stringify(b?.content)).toContain('"textDecoration":"underline"');
  });

  test('a picture is a rectangle filled with its image', () => {
    const picture = {
      kind: 'image' as const,
      key: 'pic',
      name: 'pic',
      h: 'fix' as const,
      v: 'fix' as const,
      image: { id: 'm1', width: 10, height: 5, mtype: 'image/png' },
    };
    const [shape] = laidToShapes(
      { node: picture, box: { x: 0, y: 0, w: 10, h: 5 }, children: [] },
      ['p'],
      { parentId: rootId, frameId: rootId, inLayout: false },
      ctx,
    );
    expect(shape).toMatchObject({
      type: 'rect',
      fills: [
        {
          fillOpacity: 1,
          fillImage: { id: 'm1', width: 10, height: 5, mtype: 'image/png', keepAspectRatio: true },
        },
      ],
    });
  });

  test('a board can be the file thumbnail', () => {
    const board: FrameNode = {
      kind: 'frame',
      key: 'c',
      name: 'c',
      h: 'fix',
      v: 'fix',
      thumbnail: true,
      children: [],
    };
    const [shape] = laidToShapes(
      { node: board, box: { x: 0, y: 0, w: 1, h: 1 }, children: [] },
      ['c'],
      { parentId: rootId, frameId: rootId, inLayout: false },
      ctx,
    );
    expect(shape?.useForThumbnail).toBe(true);
  });

  test('an instance nested in an instance copies the nested copy of its main', () => {
    const inner: FrameNode = {
      kind: 'frame',
      key: 'inner',
      name: 'inner',
      h: 'fix',
      v: 'fix',
      instanceOf: 'check',
      children: [],
    };
    const outer: FrameNode = {
      kind: 'frame',
      key: 'outer',
      name: 'outer',
      h: 'fix',
      v: 'fix',
      instanceOf: 'button',
      children: [inner],
    };
    const tree: Laid = {
      node: outer,
      box: { x: 0, y: 0, w: 1, h: 1 },
      children: [{ node: inner, box: { x: 0, y: 0, w: 1, h: 1 }, children: [] }],
    };
    const [, nested] = laidToShapes(
      tree,
      ['o'],
      { parentId: rootId, frameId: rootId, inLayout: false },
      ctx,
    );
    expect(nested).toMatchObject({
      componentId: 'component:check',
      componentRoot: true,
      shapeRef: 'lib:icons/button/inner',
    });
  });

  test('with a way to measure, a text carries where its lines are drawn', () => {
    const measured = {
      ...ctx,
      text: { measure: (t: string) => t.length, metrics: () => ({ ascent: 0.9, descent: 0.3 }) },
    };
    const [shape] = laidToShapes(
      { node: label, box: laid.box, children: [] },
      ['t'],
      { parentId: rootId, frameId: rootId, inLayout: false },
      measured,
    );
    expect(
      (
        (shape as unknown as { positionData: { text: string }[] }).positionData[0] as {
          text: string;
        }
      ).text,
    ).toBe('Salvar');
  });

  test('the main instance of a component that is not a variant', () => {
    const [shape] = laidToShapes(
      { node: label, box: laid.box, children: [] },
      ['m'],
      { parentId: rootId, frameId: rootId, inLayout: false },
      ctx,
      { componentId: 'c9' },
    );
    expect(shape).toMatchObject({ componentId: 'c9', mainInstance: true });
    expect(shape).not.toHaveProperty('variantId');
  });
});
