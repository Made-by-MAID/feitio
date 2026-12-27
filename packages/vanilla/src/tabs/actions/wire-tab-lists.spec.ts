import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import { wireTabLists } from './wire-tab-lists.ts';

function page(): { window: Window; nav: HTMLElement; row: HTMLElement } {
  const happy = new HappyWindow();
  happy.document.body.innerHTML =
    '<nav class="feitio-tabs" aria-label="Parts"><ul><li><a href="#t">Text</a></li><li><a href="#a" aria-current="page">Art</a></li></ul></nav>';
  const window = happy as unknown as Window;
  const nav = window.document.querySelector('.feitio-tabs') as HTMLElement;
  const row = nav.querySelector('ul') as HTMLElement;
  return { window, nav, row };
}

function size(row: HTMLElement, view: number, content: number): void {
  Object.defineProperty(row, 'clientWidth', { configurable: true, value: view });
  Object.defineProperty(row, 'scrollWidth', { configurable: true, value: content });
}

test('a row that fits has no soft edge', () => {
  const { window, nav } = page();
  wireTabLists(window, window.document);
  expect(nav.hasAttribute('data-more-start')).toBe(false);
  expect(nav.hasAttribute('data-more-end')).toBe(false);
});

test('a row with more to its end shows the end edge, and both once scrolled', () => {
  const { window, nav, row } = page();
  size(row, 300, 600);
  wireTabLists(window, nav);
  expect(nav.hasAttribute('data-more-end')).toBe(true);
  row.scrollLeft = 120;
  row.dispatchEvent(new (window as Window & typeof globalThis).Event('scroll'));
  expect(nav.hasAttribute('data-more-start')).toBe(true);
  expect(nav.hasAttribute('data-more-end')).toBe(true);
});

test('a list is wired once, however many times it is seen', () => {
  const { window, nav, row } = page();
  let listeners = 0;
  const add = row.addEventListener.bind(row);
  row.addEventListener = ((...args: Parameters<HTMLElement['addEventListener']>) => {
    listeners += 1;
    add(...args);
  }) as HTMLElement['addEventListener'];
  wireTabLists(window, nav);
  wireTabLists(window, window.document);
  expect(listeners).toBe(1);
});
