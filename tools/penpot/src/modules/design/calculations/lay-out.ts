import type {
  Box,
  DesignNode,
  FlexLayout,
  FrameNode,
  Laid,
  TextNode,
  TextStyle,
} from '../data/node.ts';
import { wrapText } from './wrap-text.ts';

export type Measure = (text: string, style: TextStyle) => number;
type Size = { w: number; h: number };
type Item = { node: DesignNode; x: number; y: number; w: number; h: number };

function textLines(
  node: TextNode,
  measure: Measure,
  width?: number,
): { size: Size; lines: string[] } {
  const lineBox = node.style.size * node.style.lineHeight;
  if (width === undefined && node.h === 'auto') {
    const lines = node.text.split('\n');
    const w = Math.max(...lines.map((line) => measure(line, node.style)));
    return { size: { w: Math.ceil(w), h: Math.round(lines.length * lineBox) }, lines };
  }
  const w = width ?? node.width ?? 0;
  const lines = wrapText(node.text, w, (text) => measure(text, node.style));
  return { size: { w, h: Math.round(lines.length * lineBox) }, lines };
}

function clamp(node: DesignNode, size: Size): Size {
  return { w: Math.max(size.w, node.minW ?? 0), h: Math.max(size.h, node.minH ?? 0) };
}

function sizeOf(node: DesignNode, measure: Measure, forcedW?: number, forcedH?: number): Size {
  if (node.kind === 'frame') return arrange(node, measure, forcedW, forcedH).size;
  if (node.kind === 'text') {
    const size = textLines(
      node,
      measure,
      forcedW ?? (node.h === 'fix' ? node.width : undefined),
    ).size;
    return clamp(node, {
      w: size.w,
      h: forcedH ?? (node.v === 'fix' ? (node.height ?? size.h) : size.h),
    });
  }
  return { w: forcedW ?? node.width ?? 0, h: forcedH ?? node.height ?? 0 };
}

type Axis = { main: 'w' | 'h'; cross: 'w' | 'h'; mainSizing: 'h' | 'v'; crossSizing: 'h' | 'v' };

function axisOf(layout: FlexLayout): Axis {
  return layout.dir === 'row'
    ? { main: 'w', cross: 'h', mainSizing: 'h', crossSizing: 'v' }
    : { main: 'h', cross: 'w', mainSizing: 'v', crossSizing: 'h' };
}

function childSize(
  child: DesignNode,
  measure: Measure,
  axis: Axis,
  main?: number,
  cross?: number,
): Size {
  return axis.main === 'w'
    ? sizeOf(child, measure, main, cross)
    : sizeOf(child, measure, cross, main);
}

/** A child's margins along the main axis (before, after) and across it (before, after). */
function margins(
  child: DesignNode,
  axis: Axis,
): { main: [number, number]; cross: [number, number] } {
  const [t, r, b, l] = child.margin ?? [0, 0, 0, 0];
  return axis.main === 'w' ? { main: [l, r], cross: [t, b] } : { main: [t, b], cross: [l, r] };
}

function offset(align: 'start' | 'center' | 'end', room: number): number {
  return align === 'start' ? 0 : align === 'center' ? room / 2 : room;
}

function arrangeFlex(
  frame: FrameNode,
  layout: FlexLayout,
  measure: Measure,
  W?: number,
  H?: number,
) {
  const axis = axisOf(layout);
  const [top, right, bottom, left] = layout.padding.map((p) => p.value) as [
    number,
    number,
    number,
    number,
  ];
  const mainPad = axis.main === 'w' ? left + right : top + bottom;
  const crossPad = axis.main === 'w' ? top + bottom : left + right;
  const outer = { w: W, h: H };
  const mainKnown = outer[axis.main];
  const crossKnown = outer[axis.cross];
  const innerCross = crossKnown === undefined ? undefined : crossKnown - crossPad;
  const gap = layout.gap.value;
  const children = frame.children.filter((child) => !child.pinBottom);

  function crossFor(child: DesignNode): number | undefined {
    return child[axis.crossSizing] === 'fill' ? innerCross : undefined;
  }

  // Main sizes: fixed and hugging children first, then the room left shared by the filling ones.
  const fixedMain = children.map((child) =>
    child[axis.mainSizing] === 'fill' && mainKnown !== undefined
      ? undefined
      : childSize(child, measure, axis, undefined, crossFor(child))[axis.main],
  );
  const fills = fixedMain.filter((m) => m === undefined).length;
  const marginMain = children.reduce(
    (sum, child) => sum + margins(child, axis).main[0] + margins(child, axis).main[1],
    0,
  );
  const used =
    fixedMain.reduce<number>((sum, m) => sum + (m ?? 0), 0) +
    gap * Math.max(0, children.length - 1) +
    marginMain;
  const share =
    fills > 0 && mainKnown !== undefined ? Math.max(0, (mainKnown - mainPad - used) / fills) : 0;
  const mains = fixedMain.map((m, i) => {
    const child = children[i] as DesignNode;
    const min = axis.main === 'w' ? (child.minW ?? 0) : (child.minH ?? 0);
    return m ?? Math.max(share, min);
  });

  if (layout.wrap && axis.main === 'w' && mainKnown !== undefined) {
    return wrapRows(frame, layout, measure, mainKnown, H, mains, [top, right, bottom, left]);
  }

  // Cross sizes, now that each child knows its main size (a text that wraps needs its width).
  let crosses = children.map(
    (child, i) => childSize(child, measure, axis, mains[i], crossFor(child))[axis.cross],
  );
  const mainTotal =
    mains.reduce((a, b) => a + b, 0) + gap * Math.max(0, children.length - 1) + marginMain;
  const crossOuter = crosses.map((c, i) => {
    const [before, after] = margins(children[i] as DesignNode, axis).cross;
    return c + before + after;
  });
  const size = clamp(frame, {
    [axis.main]: mainKnown ?? mainTotal + mainPad,
    [axis.cross]: crossKnown ?? Math.max(0, ...crossOuter) + crossPad,
  } as Size);
  // A board that hugs its content: the children that fill across take the cross size it ended with.
  const stretched = size[axis.cross] - crossPad;
  crosses = children.map((child, i) =>
    child[axis.crossSizing] === 'fill' ? stretched : (crosses[i] as number),
  );

  const room = size[axis.main] - mainPad - mainTotal;
  const between =
    layout.justify === 'space-between' && children.length > 1
      ? gap + room / (children.length - 1)
      : gap;
  let cursor =
    (axis.main === 'w' ? left : top) +
    (layout.justify === 'space-between'
      ? 0
      : offset(layout.justify === 'start' ? 'start' : layout.justify, room));
  const items: Item[] = children.map((node, i) => {
    const main = mains[i] as number;
    const cross = crosses[i] as number;
    const m = margins(node, axis);
    const crossStart =
      (axis.main === 'w' ? top : left) +
      m.cross[0] +
      offset(node.alignSelf ?? layout.align, stretched - cross - m.cross[0] - m.cross[1]);
    const at = cursor + m.main[0];
    cursor += m.main[0] + main + m.main[1] + between;
    return axis.main === 'w'
      ? { node, x: at, y: crossStart, w: main, h: cross }
      : { node, x: crossStart, y: at, w: cross, h: main };
  });
  return { size, items };
}

function wrapRows(
  frame: FrameNode,
  layout: FlexLayout,
  measure: Measure,
  W: number,
  H: number | undefined,
  widths: number[],
  [top, right, bottom, left]: [number, number, number, number],
) {
  const gap = layout.gap.value;
  const rowGap = layout.crossGap?.value ?? gap;
  const inner = W - left - right;
  const heights = frame.children.map((child, i) => sizeOf(child, measure, widths[i]).h);
  const rows: number[][] = [];
  let width = 0;
  frame.children.forEach((_, i) => {
    const w = widths[i] as number;
    const row = rows.at(-1);
    if (row && width + gap + w <= inner + 0.01) {
      row.push(i);
      width += gap + w;
    } else {
      rows.push([i]);
      width = w;
    }
  });
  const items: Item[] = [];
  let y = top;
  for (const row of rows) {
    const rowH = Math.max(...row.map((i) => heights[i] as number));
    let x = left;
    for (const i of row) {
      const node = frame.children[i] as DesignNode;
      const h = heights[i] as number;
      items.push({
        node,
        x,
        y: y + offset(node.alignSelf ?? layout.align, rowH - h),
        w: widths[i] as number,
        h,
      });
      x += (widths[i] as number) + gap;
    }
    y += rowH + rowGap;
  }
  const contentH = y - rowGap - top;
  return { size: clamp(frame, { w: W, h: H ?? contentH + top + bottom }), items };
}

function arrange(frame: FrameNode, measure: Measure, forcedW?: number, forcedH?: number) {
  const W = forcedW ?? (frame.h === 'fix' ? frame.width : undefined);
  const H = forcedH ?? (frame.v === 'fix' ? frame.height : undefined);
  if (frame.layout) return arrangeFlex(frame, frame.layout, measure, W, H);
  const items: Item[] = frame.children.map((node) => {
    const size = sizeOf(node, measure);
    return { node, x: node.at?.x ?? 0, y: node.at?.y ?? 0, w: size.w, h: size.h };
  });
  return { size: { w: W ?? frame.width ?? 0, h: H ?? frame.height ?? 0 }, items };
}

function place(node: DesignNode, box: Box, measure: Measure): Laid {
  if (node.kind === 'text')
    return { node, box, children: [], lines: textLines(node, measure, box.w).lines };
  if (node.kind !== 'frame') return { node, box, children: [] };
  const { items } = arrange(node, measure, box.w, box.h);
  const boxOf = new Map(items.map((item) => [item.node, item]));
  // Children keep their order; a pinned one spans the board's width at its bottom.
  const children = node.children.map((child) => {
    const item = boxOf.get(child);
    if (item)
      return place(child, { x: box.x + item.x, y: box.y + item.y, w: item.w, h: item.h }, measure);
    const h = sizeOf(child, measure, box.w).h;
    return place(child, { x: box.x, y: box.y + box.h - h, w: box.w, h }, measure);
  });
  return { node, box, children };
}

/**
 * Where every node of a design goes, the way Penpot's flex layout puts it: hugging boards take their
 * content plus padding, filling children share the room left, texts are as wide as their words (or wrap
 * at the width they are given) and as tall as their lines (width rounded up, height to the nearest pixel, as Penpot's renderer measures them).
 */
export function layOut(node: DesignNode, origin: { x: number; y: number }, measure: Measure): Laid {
  const size = sizeOf(node, measure);
  return place(node, { x: origin.x, y: origin.y, w: size.w, h: size.h }, measure);
}
