import { layOut, type Measure } from '../../design/calculations/lay-out.ts';
import type { DesignNode, FrameNode } from '../../design/data/node.ts';
import { flex, frame, px, text } from '../../feitio/calculations/build.ts';
import type { Theme } from '../../feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../feitio/data/component-set.ts';
import { laidToShapes } from '../../penpot/calculations/laid-to-shapes.ts';
import { rootId, type Shape, type ShapeContext } from '../../penpot/data/shape.ts';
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
 * A variant set on a page at `origin`: its board, each variant the main instance of its component (ids
 * from `['component', set, variant]`, so instances anywhere can point to them). Returns the shapes, the
 * component records and the board's box.
 */
export function setShapes(
  set: ComponentSet,
  origin: { x: number; y: number },
  measure: Measure,
  ctx: ShapeContext,
  pageId: string,
): { shapes: Shape[]; components: ComponentRecord[]; height: number } {
  const laid = layOut(container(set), origin, measure);
  const setPath = ['component', set.key];
  const setId = ctx.shapeId(setPath);
  const [board] = laidToShapes(
    { ...laid, children: [] },
    setPath,
    { parentId: rootId, frameId: rootId, inLayout: false },
    ctx,
  );
  const variantIds = laid.children
    .map((child) => ctx.shapeId([...setPath, child.node.key]))
    .reverse();
  const shapes: Shape[] = [{ ...(board as Shape), shapes: variantIds, isVariantContainer: true }];
  const components: ComponentRecord[] = [];
  laid.children.forEach((child, i) => {
    const variant = set.variants[i];
    if (!variant) return;
    const { id } = ctx.component(componentKey(set, variant.props));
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
      variantProperties: set.properties.map((name, p) => ({ name, value: variant.props[p] ?? '' })),
    });
  });
  return { shapes, components, height: laid.box.h };
}

/** The title block of a component page: the family, the name and its one line. */
function header(theme: Theme, family: string, name: string, lede: string): FrameNode {
  return frame(
    'header',
    'Header',
    [
      text('family', family, theme.text('ui-small-bold', 'text-soft')),
      text('name', name, theme.text('h1', 'text')),
      ...(lede ? [text('lede', lede, theme.text('body', 'text'), { h: 'fix', width: 720 })] : []),
    ],
    { layout: flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)]) },
  );
}

/**
 * A component's page: its name and line at the top, its variant sets one under the other, and its
 * design notes in a column on the right.
 */
export function componentPage(
  page: { id: string; key: string; name: string; family: string; lede: string },
  sets: readonly ComponentSet[],
  notes: readonly FrameNode[],
  theme: Theme,
  measure: Measure,
  ctx: ShapeContext,
): { page: PagePlan; components: ComponentRecord[] } {
  const where = { parentId: rootId, frameId: rootId, inLayout: false };
  const top = layOut(header(theme, page.family, page.name, page.lede), { x: 0, y: 0 }, measure);
  const shapes: Shape[] = [...laidToShapes(top, ['page', page.key, 'header'], where, ctx)];
  const components: ComponentRecord[] = [];
  let y = top.box.h + 96;
  for (const set of sets) {
    const placed = setShapes(set, { x: 0, y }, measure, ctx, page.id);
    shapes.push(...placed.shapes);
    components.push(...placed.components);
    y += placed.height + 96;
  }
  const right = Math.max(720, ...sets.map((s) => s.width)) + 160;
  let noteY = top.box.h + 96;
  for (const note of notes) {
    const laid = layOut(note, { x: right, y: noteY }, measure);
    shapes.push(...laidToShapes(laid, ['page', page.key, 'notes', note.key], where, ctx));
    noteY += laid.box.h + 48;
  }
  return { page: { id: page.id, name: page.name, shapes }, components };
}
