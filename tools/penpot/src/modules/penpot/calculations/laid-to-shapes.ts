import svgpath from 'svgpath';
import type { Bound, DesignNode, FrameNode, Laid, Paint, Stroke } from '../../design/data/node.ts';
import type { Shape, ShapeContext } from '../data/shape.ts';
import { geometry } from './geometry.ts';
import { positionData } from './position-data.ts';
import { textContent } from './text-content.ts';

/** What makes the root of a design the main instance of a component (a variant, when it has a set). */
export type MainOf = {
  readonly componentId: string;
  readonly variantId?: string;
  readonly variantName?: string;
};

type Where = {
  readonly path: readonly string[];
  readonly parentId: string;
  readonly frameId: string;
  /** The parent lays its children out: they get sizing attributes. */
  readonly inLayout: boolean;
  /** Inside an instance: the path of the main shape the root of the instance copies, and the keys below it. */
  readonly instance?: {
    readonly fileId: string;
    readonly mainPath: readonly string[];
    readonly below: readonly string[];
  };
};

function fills(paint?: Paint): Record<string, unknown>[] {
  return paint ? [{ fillColor: paint.value.hex, fillOpacity: paint.value.opacity }] : [];
}

function strokes(stroke?: Stroke & { cap?: 'round' }): Record<string, unknown>[] {
  if (!stroke) return [];
  return [
    {
      strokeColor: stroke.paint.value.hex,
      strokeOpacity: stroke.paint.value.opacity,
      strokeWidth: stroke.width.value,
      strokeAlignment: stroke.align,
      strokeStyle: stroke.style,
      ...(stroke.cap ? { strokeCapStart: stroke.cap, strokeCapEnd: stroke.cap } : {}),
    },
  ];
}

function bind(
  tokens: Record<string, string>,
  attrs: readonly string[],
  bound?: Bound<unknown>,
): void {
  if (bound?.token) for (const attr of attrs) tokens[attr] = bound.token;
}

function frameAttrs(node: FrameNode, tokens: Record<string, string>): Record<string, unknown> {
  const attrs: Record<string, unknown> = {
    showContent: !node.clip,
    ...(node.thumbnail ? { useForThumbnail: true } : {}),
  };
  if (node.radius) {
    node.radius.forEach((r, i) => {
      attrs[`r${i + 1}`] = r.value;
      bind(tokens, [`r${i + 1}`], r);
    });
  }
  if (node.shadows?.length) {
    attrs.shadow = node.shadows.map(({ value: s }) => ({
      id: null,
      style: s.inset ? 'inner-shadow' : 'drop-shadow',
      offsetX: s.x,
      offsetY: s.y,
      blur: s.blur,
      spread: s.spread,
      hidden: false,
      color: { color: s.color.hex, opacity: s.color.opacity },
    }));
    const tokened = node.shadows.find((s) => s.token);
    if (node.shadows.length === 1) bind(tokens, ['shadow'], tokened);
  }
  const layout = node.layout;
  if (layout) {
    const row = layout.dir === 'row';
    const cross = layout.crossGap ?? layout.gap;
    Object.assign(attrs, {
      layout: 'flex',
      layoutFlexDir: layout.dir,
      layoutGapType: 'multiple',
      layoutGap: row
        ? { rowGap: cross.value, columnGap: layout.gap.value }
        : { rowGap: layout.gap.value, columnGap: cross.value },
      layoutPaddingType: 'multiple',
      layoutPadding: Object.fromEntries(layout.padding.map((p, i) => [`p${i + 1}`, p.value])),
      layoutAlignItems: layout.align,
      layoutJustifyContent: layout.justify,
      layoutAlignContent: 'start',
      layoutJustifyItems: 'start',
      layoutWrapType: layout.wrap ? 'wrap' : 'nowrap',
    });
    bind(tokens, [row ? 'columnGap' : 'rowGap'], layout.gap);
    bind(tokens, [row ? 'rowGap' : 'columnGap'], layout.crossGap);
    layout.padding.forEach((p, i) => {
      bind(tokens, [`p${i + 1}`], p);
    });
  }
  return attrs;
}

/**
 * Penpot keeps a least size only on boards that do not hug their content: when the least size is what
 * the board ends up with, the board is fixed at it instead.
 */
function sizing(node: DesignNode, box: { w: number; h: number }): Record<string, unknown> {
  const pinned = (sizing: string, min: number | undefined, size: number) =>
    sizing === 'auto' && min !== undefined && size <= min + 0.01 ? 'fix' : sizing;
  return {
    layoutItemHSizing: pinned(node.h, node.minW, box.w),
    layoutItemVSizing: pinned(node.v, node.minH, box.h),
    ...(node.minW === undefined ? {} : { layoutItemMinW: node.minW }),
    ...(node.minH === undefined ? {} : { layoutItemMinH: node.minH }),
    ...(node.alignSelf === undefined ? {} : { layoutItemAlignSelf: node.alignSelf }),
    ...(node.pinBottom
      ? { layoutItemAbsolute: true, constraintsH: 'leftright', constraintsV: 'bottom' }
      : {}),
    ...(node.margin === undefined
      ? {}
      : {
          layoutItemMarginType: 'multiple',
          layoutItemMargin: Object.fromEntries(node.margin.map((m, i) => [`m${i + 1}`, m])),
        }),
  };
}

function kindAttrs(
  laid: Laid,
  ctx: ShapeContext,
  tokens: Record<string, string>,
): Record<string, unknown> {
  const node = laid.node;
  switch (node.kind) {
    case 'frame':
      bind(tokens, ['fill'], node.fill);
      bind(tokens, ['strokeColor'], node.stroke?.paint);
      bind(
        tokens,
        ['strokeWidthTop', 'strokeWidthRight', 'strokeWidthBottom', 'strokeWidthLeft'],
        node.stroke?.width,
      );
      return {
        type: 'frame',
        fills: fills(node.fill),
        strokes: [...strokes(node.stroke), ...strokes(node.halo)],
        ...frameAttrs(node, tokens),
      };
    case 'text': {
      const fontId = ctx.fontIds.get(node.style.family);
      if (!fontId)
        throw new Error(`no Penpot font for ${node.style.family}: upload the fonts first`);
      if (node.style.typography) tokens.typography = node.style.typography;
      bind(tokens, ['fill'], node.style.color);
      return {
        type: 'text',
        growType: node.h === 'auto' ? 'auto-width' : node.v === 'auto' ? 'auto-height' : 'fixed',
        content: textContent(node, fontId),
        fills: [],
        ...(ctx.text
          ? { positionData: positionData(node, laid.box, laid.lines ?? [node.text], ctx.text) }
          : {}),
      };
    }
    case 'path':
      bind(tokens, ['fill'], node.fill);
      bind(tokens, ['strokeColor'], node.stroke?.paint);
      return {
        type: 'path',
        content: svgpath(node.d).translate(laid.box.x, laid.box.y).round(3).toString(),
        fills: fills(node.fill),
        strokes: strokes(node.stroke),
        constraintsH: 'scale',
        constraintsV: 'scale',
      };
    case 'ellipse':
      bind(tokens, ['fill'], node.fill);
      return { type: 'circle', fills: fills(node.fill), strokes: [] };
    case 'image':
      return {
        type: 'rect',
        fills: [{ fillOpacity: 1, fillImage: { ...node.image, keepAspectRatio: true } }],
        strokes: [],
      };
  }
  bind(tokens, ['fill'], node.fill);
  const radius = Object.fromEntries((node.radius ?? []).map((r, i) => [`r${i + 1}`, r.value]));
  for (const [i, r] of (node.radius ?? []).entries()) bind(tokens, [`r${i + 1}`], r);
  return { type: 'rect', fills: fills(node.fill), strokes: [], ...radius };
}

function walk(laid: Laid, where: Where, ctx: ShapeContext, main?: MainOf): Shape[] {
  const node = laid.node;
  const id = ctx.shapeId(where.path);
  const tokens: Record<string, string> = {};
  const attrs = kindAttrs(laid, ctx, tokens);

  // An instance of a library component starts here; inside one, every shape copies its main's shape,
  // and an instance nested in it copies the nested instance of the main.
  const component =
    node.kind === 'frame' && node.instanceOf ? ctx.component(node.instanceOf) : undefined;
  const instance =
    where.instance && component
      ? { ...where.instance, below: [...where.instance.below, node.key] }
      : component
        ? { fileId: component.fileId, mainPath: component.mainPath, below: [] as readonly string[] }
        : where.instance && { ...where.instance, below: [...where.instance.below, node.key] };
  const copy: Record<string, unknown> = {};
  if (component) {
    Object.assign(copy, {
      componentId: component.id,
      componentFile: component.fileId,
      componentRoot: true,
    });
  }
  if (instance)
    copy.shapeRef = ctx.shapeIdIn(instance.fileId, [...instance.mainPath, ...instance.below]);
  if (node.touched?.length) copy.touched = node.touched;
  const mainAttrs = main
    ? {
        componentId: main.componentId,
        componentFile: ctx.fileId,
        componentRoot: true,
        mainInstance: true,
        ...(main.variantId
          ? { variantId: main.variantId, variantName: main.variantName ?? '' }
          : {}),
      }
    : {};

  const childWhere = (child: Laid): Where => ({
    path: [...where.path, child.node.key],
    parentId: id,
    frameId: node.kind === 'frame' ? id : where.frameId,
    inLayout: node.kind === 'frame' && node.layout !== undefined,
    ...(instance ? { instance } : {}),
  });
  const children = laid.children.map((child) => walk(child, childWhere(child), ctx));
  // Penpot draws the last child on top, and its flex layout places them from the last one.
  const childIds = laid.children.map((child) => ctx.shapeId([...where.path, child.node.key]));
  const shapes = node.kind === 'frame' && node.layout ? [...childIds].reverse() : childIds;

  const shape: Shape = {
    id,
    name: node.name,
    parentId: where.parentId,
    frameId: where.frameId,
    ...geometry(laid.box),
    ...attrs,
    ...(node.kind === 'frame' ? { shapes } : {}),
    ...(where.inLayout || node.kind === 'frame' ? sizing(node, laid.box) : {}),
    ...(node.opacity === undefined ? {} : { opacity: node.opacity }),
    ...(Object.keys(tokens).length ? { appliedTokens: tokens } : {}),
    ...copy,
    ...mainAttrs,
  } as Shape;
  return [shape, ...children.flat()];
}

/**
 * The Penpot shapes of a laid-out design, parents before children, with tokens applied: what each value
 * is bound to goes into `appliedTokens`, so Penpot updates the shape when the token or the theme changes.
 */
export function laidToShapes(
  laid: Laid,
  path: readonly string[],
  parent: { readonly parentId: string; readonly frameId: string; readonly inLayout: boolean },
  ctx: ShapeContext,
  main?: MainOf,
): Shape[] {
  return walk(laid, { path, ...parent }, ctx, main);
}
