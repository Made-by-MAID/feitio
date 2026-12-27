import { expect, test } from 'bun:test';
import { brokenSummary, lineEndOf, markedSourceHtml, withLineEnd } from './source-text.ts';

const link = (start: number, end: number, target = 'x') => ({
  start,
  end,
  kind: 'wiki' as const,
  target,
  label: target,
});

test('the layer marks the broken links and escapes the rest', () => {
  expect(markedSourceHtml('a [[x]] <b>', [link(2, 7)])).toBe('a <mark>[[x]]</mark> &lt;b&gt;');
  expect(markedSourceHtml('a\n', [])).toBe('a\n ');
});

test('line ends come back as the file had them', () => {
  expect(lineEndOf('a\r\nb\r\n')).toBe('\r\n');
  expect(lineEndOf('a\r\nb\nc')).toBe('\n');
  expect(lineEndOf('a')).toBe('\n');
  expect(withLineEnd('a\nb', '\r\n')).toBe('a\r\nb');
  expect(withLineEnd('a\nb', '\n')).toBe('a\nb');
});

test('the summary says how many and which, once each', () => {
  expect(brokenSummary([], '{n} one: {names}', '{n} many: {names}')).toBe('');
  expect(brokenSummary([link(0, 1, 'a')], '{n} one: {names}', '{n} many: {names}')).toBe(
    '1 one: a',
  );
  expect(
    brokenSummary(
      [link(0, 1, 'a'), link(2, 3, 'b'), link(4, 5, 'a')],
      '{n} one',
      '{n} many: {names}',
    ),
  ).toBe('3 many: a, b');
});
