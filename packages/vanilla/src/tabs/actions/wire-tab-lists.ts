import { tabEdges, tabScrollFor } from '../calculations/tab-scroll.ts';

/** TabLists already wired: an Astro script and a React hook may both see one. */
const wired = new WeakSet<HTMLElement>();

/**
 * Wires every TabList under root (root itself too, when it is one), each only once: its row opens with
 * the current tab in view, and data-more-start and data-more-end say which ends have more tabs to
 * scroll to, for the soft edges. The tabs are links: the keyboard and the clicks are the browser's.
 */
export function wireTabLists(window: Window, root: ParentNode): void {
  const own = 'matches' in root && (root as Element).matches('.feitio-tabs');
  const lists = [
    ...(own ? [root as HTMLElement] : []),
    ...root.querySelectorAll<HTMLElement>('.feitio-tabs'),
  ];
  for (const nav of lists) {
    const row = nav.querySelector<HTMLElement>(':scope > ul');
    if (!row || wired.has(nav)) continue;
    wired.add(nav);
    function edges(): void {
      if (!row) return;
      const more = tabEdges(row.scrollLeft, row.clientWidth, row.scrollWidth);
      nav.toggleAttribute('data-more-start', more.start);
      nav.toggleAttribute('data-more-end', more.end);
    }
    const current = row.querySelector<HTMLElement>('a[aria-current="page"]');
    if (current && row.scrollWidth > row.clientWidth) {
      const box = row.getBoundingClientRect();
      const tab = current.getBoundingClientRect();
      const start = tab.left - box.left + row.scrollLeft;
      row.scrollLeft = tabScrollFor(
        { start, end: start + tab.width },
        row.scrollLeft,
        row.clientWidth,
        row.scrollWidth,
        tab.height,
      );
    }
    row.addEventListener('scroll', edges, { passive: true });
    window.addEventListener('resize', edges);
    const Observer = (window as Window & { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
    if (Observer) new Observer(edges).observe(row);
    edges();
  }
}
