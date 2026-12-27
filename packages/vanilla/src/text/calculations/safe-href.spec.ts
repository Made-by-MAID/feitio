import { expect, test } from 'bun:test';
import { safeHref } from './safe-href.ts';

test('web and mail addresses, and addresses inside the site, are links', () => {
  expect(safeHref(' https://feitio.bymaid.com/ ')).toBe('https://feitio.bymaid.com/');
  expect(safeHref('HTTP://x.dev')).toBe('HTTP://x.dev');
  expect(safeHref('mailto:a@b.dev')).toBe('mailto:a@b.dev');
  expect(safeHref('/pt/components/')).toBe('/pt/components/');
  expect(safeHref('#part')).toBe('#part');
  expect(safeHref('page.html?a=1:2')).toBe('page.html?a=1:2');
});

test('scripts, data and hidden schemes are not links', () => {
  expect(safeHref('javascript:alert(1)')).toBeUndefined();
  expect(safeHref('JavaScript:alert(1)')).toBeUndefined();
  expect(safeHref('data:text/html,hi')).toBeUndefined();
  expect(safeHref('java\tscript:alert(1)')).toBeUndefined();
  expect(safeHref('https://x.dev/a b')).toBeUndefined();
  expect(safeHref('   ')).toBeUndefined();
});
