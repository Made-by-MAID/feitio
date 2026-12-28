import { layOut, type Measure } from '../../design/calculations/lay-out.ts';
import type { DesignNode, FrameNode } from '../../design/data/node.ts';
import { flex, frame, px } from '../../feitio/calculations/build.ts';
import type { ComponentSet } from '../../feitio/data/component-set.ts';
import { laidToShapes } from '../../penpot/calculations/laid-to-shapes.ts';
import { rootId, type ShapeContext } from '../../penpot/data/shape.ts';
import type { ComponentRecord, PagePlan } from '../data/library.ts';

/** The key of a variant's component: the set's key and its property values (`button/primary-small-no-default`). */
export function componentKey(set: ComponentSet, props: readonly string[]): string {
  return `${set.key}/${props.join('-')}`;
}

/** Penpot's look for a variant set's board: a lilac line around the variants, which wrap inside. */
function container(set: ComponentSet): FrameNode {
  const lilac = { value: { hex: '#bb97d8', opacity: 1 } };
  return frame(
    set.key,
    set.name,
    set.variants.map((v) => ({ ...v.design, key: v.props.join('-') }) as DesignNode),
    {
      h: 'fix',
      width: set.width,
      layout: flex('row', px(20), [px(30), px(30), px(30), px(30)], {
        wrap: true,
        crossGap: px(20),
      }),
      stroke: { paint: lilac, width: px(2), style: 'solid', align: 'inner' },
      radius: [px(4), px(4), px(4), px(4)],
    },
  );
}

/**
 * The Components page: the variant board of each set, one under the other, every variant the
 * main instance of its component. Returns the page and the component records.
 */
export function componentsPage(
  sets: readonly ComponentSet[],
  measure: Measure,
  ctx: ShapeContext,
  pageId: string,
): { page: PagePlan; components: ComponentRecord[] } {
  const shapes: PagePlan['shapes'][number][] = [];
  const components: ComponentRecord[] = [];
  let y = 0;
  for (const set of sets) {
    // Penpot writes each board's name above it: the set needs no title of its own.
    const laid = layOut(container(set), { x: 0, y }, measure);
    const setPath = ['components', set.key];
    const setId = ctx.shapeId(setPath);
    const [board, ...rest] = laidToShapes(
      { ...laid, children: [] },
      setPath,
      { parentId: rootId, frameId: rootId, inLayout: false },
      ctx,
    );
    // Penpot's flex layout reads a board's children from the last one.
    const variantIds = laid.children
      .map((child) => ctx.shapeId([...setPath, child.node.key]))
      .reverse();
    shapes.push(
      { ...(board as PagePlan['shapes'][number]), shapes: variantIds, isVariantContainer: true },
      ...rest,
    );
    laid.children.forEach((child, i) => {
      const variant = set.variants[i];
      if (!variant) return;
      const key = componentKey(set, variant.props);
      const { id } = ctx.component(key);
      const path = [...setPath, child.node.key];
      shapes.push(
        ...laidToShapes(child, path, { parentId: setId, frameId: setId, inLayout: true }, ctx, {
          componentId: id,
          variantId: setId,
          variantName: variant.props.join(', '),
        }),
      );
      components.push({
        id,
        name: set.name,
        path: '',
        mainInstanceId: ctx.shapeId(path),
        mainInstancePage: pageId,
        variantId: setId,
        variantProperties: set.properties.map((name, p) => ({
          name,
          value: variant.props[p] ?? '',
        })),
      });
    });
    y = laid.box.y + laid.box.h + 80;
  }
  return { page: { id: pageId, name: 'Components', shapes }, components };
}
