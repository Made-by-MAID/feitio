/** A point on the screen: the middle of an item, or of the one in the hand. */
export type Point = { x: number; y: number };

/** How the items are laid out: a column of rows, or tiles that wrap. */
export type ReorderLayout = 'list' | 'tiles';

/**
 * Where a key moves the item in the hand: one place up or down (and sideways among tiles, mirrored
 * when the page reads right to left), Home and End to the ends, never past them. Undefined for any
 * other key.
 */
export function keyMove(
  key: string,
  index: number,
  count: number,
  layout: ReorderLayout,
  rtl = false,
): number | undefined {
  const last = count - 1;
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  const forth = rtl ? 'ArrowLeft' : 'ArrowRight';
  if (key === 'Home') return 0;
  if (key === 'End') return last;
  if (key === 'ArrowUp' || (layout === 'tiles' && key === back)) return Math.max(0, index - 1);
  if (key === 'ArrowDown' || (layout === 'tiles' && key === forth))
    return Math.min(last, index + 1);
  return undefined;
}

/** The order with one item taken from one place and put at another. */
export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item as T);
  return next;
}

/**
 * Where the item in the hand lands among the others (their middles, in order): in a list, after
 * every row whose middle it passed; among tiles, beside the nearest tile, on the side it is on.
 */
export function dropIndex(
  others: Point[],
  hand: Point,
  layout: ReorderLayout,
  rtl = false,
): number {
  if (layout === 'list') return others.filter((o) => o.y < hand.y).length;
  let nearest = -1;
  let best = Number.POSITIVE_INFINITY;
  others.forEach((o, i) => {
    const d = Math.hypot(o.x - hand.x, o.y - hand.y);
    if (d < best) {
      best = d;
      nearest = i;
    }
  });
  if (nearest === -1) return 0;
  const after = rtl ? hand.x < (others[nearest]?.x ?? 0) : hand.x > (others[nearest]?.x ?? 0);
  return after ? nearest + 1 : nearest;
}
