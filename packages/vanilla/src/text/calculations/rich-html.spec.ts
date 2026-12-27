import { expect, test } from 'bun:test';
import { blocksHtml, escapeHtml, markdownHtml, runsHtml } from './rich-html.ts';

test('the HTML has only paragraphs, lists, strong, em, br and links', () => {
  expect(
    markdownHtml(
      'Notes for the art of **Pinned versions**:\n*soon*\n\n- a lock on a package\n- [docs](https://x.dev/?a=1&b=2)\n\n1. one',
    ),
  ).toBe(
    '<p>Notes for the art of <strong>Pinned versions</strong>:<br><em>soon</em></p><ul><li>a lock on a package</li><li><a href="https://x.dev/?a=1&amp;b=2">docs</a></li></ul><ol><li>one</li></ol>',
  );
});

test('written HTML, scripts and pictures from other sites come out as text', () => {
  expect(markdownHtml('<img src=x onerror="alert(1)"> \'q\'')).toBe(
    '<p>&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &#39;q&#39;</p>',
  );
  expect(markdownHtml('[x](javascript:alert(1))')).toBe('<p>x)</p>');
  expect(escapeHtml('<a href="x">&</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
});

test('one link around the runs that share its address, bold outside italic', () => {
  expect(
    runsHtml([
      { text: 'a', href: '/x' },
      { text: 'b', href: '/x', bold: true, italic: true },
      { text: 'c', href: '/y' },
      { text: '.' },
    ]),
  ).toBe('<a href="/x">a<strong><em>b</em></strong></a><a href="/y">c</a>.');
  expect(blocksHtml([])).toBe('');
});
