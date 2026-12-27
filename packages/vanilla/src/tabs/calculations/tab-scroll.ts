/** How many pixels of scroll left count as more: rounding leaves one or two. */
const SLACK = 2;

/**
 * Which ends of a TabList's row have more tabs to scroll to, for its soft edges. The scroll is read
 * by its size, so a right-to-left row (whose scroll runs negative) gets the same answer.
 */
export function tabEdges(
  scrollStart: number,
  viewWidth: number,
  scrollWidth: number,
): { start: boolean; end: boolean } {
  const scrolled = Math.abs(scrollStart);
  return {
    start: scrolled > SLACK,
    end: scrolled + viewWidth < scrollWidth - SLACK,
  };
}

/**
 * Where the row scrolls to show the current tab, with some room beside it: the same place when it is
 * already in view, and never past either end of the row. Positions are from the row's start.
 */
export function tabScrollFor(
  tab: { start: number; end: number },
  scrollStart: number,
  viewWidth: number,
  scrollWidth: number,
  room: number,
): number {
  const max = Math.max(scrollWidth - viewWidth, 0);
  let next = scrollStart;
  if (tab.end + room > scrollStart + viewWidth) next = tab.end + room - viewWidth;
  if (tab.start - room < next) next = tab.start - room;
  return Math.min(Math.max(next, 0), max);
}
