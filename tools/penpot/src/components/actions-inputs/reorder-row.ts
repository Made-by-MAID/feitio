import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';

/** How an item of a reorderable list stands: at rest, its handle hovered, in the hand (held or lifted), or the gap where it lands. */
export type ItemState = 'rest' | 'handle-hover' | 'held' | 'gap';

/** The handle: 32 by 32, the menu icon at 1.2em in soft ink; hovered, in ink on raised paper. */
export function handle(theme: Theme, menu: Icon, hovered: boolean): FrameNode {
  const size = theme.num('control.min-size-small').value;
  return frame(
    'handle',
    'handle',
    [iconDesign(menu, 24, theme.color(hovered ? 'text' : 'text-soft'), { instance: true })],
    {
      h: 'fix',
      v: 'fix',
      width: size,
      height: size,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: 'center',
      }),
      radius: corners(theme),
      ...(hovered ? { fill: theme.color('surface-raised') } : {}),
    },
  );
}

/**
 * The paper of an item: top paper with the hairline at rest; in the hand, the ink line and the lifted
 * shadow (the CSS also leans it by a degree, which Penpot's boards here do not); the gap, dashed and empty.
 */
export function itemLook(theme: Theme, state: ItemState, restLine = 'line'): Partial<FrameNode> {
  if (state === 'gap')
    return { stroke: line(theme, theme.color('text-soft'), 'dashed'), radius: corners(theme) };
  return {
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color(state === 'held' ? 'text' : restLine)),
    radius: corners(theme),
    ...(state === 'held' ? { shadows: [theme.shadow('lift')] } : {}),
  };
}

/** Places boards (their lines outside) at their places without a layout (so one can float over the others while it is dragged). */
export function stacked(
  key: string,
  name: string,
  rows: readonly { node: FrameNode; y: number; x?: number }[],
  width: number,
  height: number,
): FrameNode {
  const children: DesignNode[] = rows.map(({ node, y, x = 0 }) => ({
    ...node,
    at: { x: x + 1, y: y + 1 },
  }));
  return frame(key, name, children, { h: 'fix', v: 'fix', width, height });
}
