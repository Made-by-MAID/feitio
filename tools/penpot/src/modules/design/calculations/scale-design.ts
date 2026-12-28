import svgpath from 'svgpath';
import type { Bound, DesignNode, FrameNode } from '../data/node.ts';

function n(b: Bound<number>, k: number): Bound<number> {
  return { value: b.value * k };
}

function four(values: readonly Bound<number>[] | undefined, k: number) {
  return values?.map((v) => n(v, k)) as
    | [Bound<number>, Bound<number>, Bound<number>, Bound<number>]
    | undefined;
}

/**
 * A design drawn `k` times larger, for a cover's hero: every size, gap, line, corner and letter scaled.
 * Scaled values no longer equal their tokens, so they are unbound; each shape is marked as changed from
 * its main in what was scaled (Penpot's touched groups), so a copy keeps its size when the main syncs.
 */
export function scaleDesign(node: DesignNode, k: number): DesignNode {
  const sized = {
    ...(node.width === undefined ? {} : { width: node.width * k }),
    ...(node.height === undefined ? {} : { height: node.height * k }),
    ...(node.minW === undefined ? {} : { minW: node.minW * k }),
    ...(node.minH === undefined ? {} : { minH: node.minH * k }),
    ...(node.at ? { at: { x: node.at.x * k, y: node.at.y * k } } : {}),
    ...(node.margin
      ? { margin: node.margin.map((m) => m * k) as [number, number, number, number] }
      : {}),
  };
  switch (node.kind) {
    case 'text':
      return {
        ...node,
        ...sized,
        style: {
          ...node.style,
          size: node.style.size * k,
          letterSpacing: node.style.letterSpacing * k,
          typography: undefined,
        },
        touched: ['geometry-group', 'text-font-group', 'text-display-group'],
      };
    case 'path':
      return {
        ...node,
        ...sized,
        d: svgpath(node.d).scale(k).toString(),
        ...(node.stroke ? { stroke: { ...node.stroke, width: n(node.stroke.width, k) } } : {}),
        touched: ['geometry-group', 'stroke-group'],
      };
    case 'frame': {
      const frame: FrameNode = {
        ...node,
        ...sized,
        children: node.children.map((child) => scaleDesign(child, k)),
        ...(node.stroke ? { stroke: { ...node.stroke, width: n(node.stroke.width, k) } } : {}),
        ...(node.halo ? { halo: { ...node.halo, width: n(node.halo.width, k) } } : {}),
        ...(node.radius ? { radius: four(node.radius, k) } : {}),
        ...(node.shadows
          ? {
              shadows: node.shadows.map((s) => ({
                value: {
                  ...s.value,
                  x: s.value.x * k,
                  y: s.value.y * k,
                  blur: s.value.blur * k,
                  spread: s.value.spread * k,
                },
              })),
            }
          : {}),
        ...(node.layout
          ? {
              layout: {
                ...node.layout,
                gap: n(node.layout.gap, k),
                ...(node.layout.crossGap ? { crossGap: n(node.layout.crossGap, k) } : {}),
                padding: four(node.layout.padding, k) as FrameNode['radius'] & object,
              },
            }
          : {}),
        touched: [
          'geometry-group',
          'stroke-group',
          'radius-group',
          'shadow-group',
          'layout-gap',
          'layout-padding',
          'layout-item-min-h',
        ],
      };
      return frame;
    }
    case 'rect':
      return {
        ...node,
        ...sized,
        ...(node.radius ? { radius: four(node.radius, k) } : {}),
        touched: ['geometry-group', 'radius-group'],
      };
    default:
      return { ...node, ...sized, touched: ['geometry-group'] };
  }
}
