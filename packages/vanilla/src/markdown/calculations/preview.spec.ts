import { expect, test } from 'bun:test';
import type { Note } from '../data/markdown-editor.ts';
import { previewHtml, wikiAsMarkdown } from './preview.ts';

const NOTES: Note[] = [
  { name: 'publicacao-automatica-no-linkedin', path: 'tasks/publicacao-automatica-no-linkedin.md' },
  { name: 'rules', path: 'career/linkedin/posts/rules.md' },
];

test('wiki links become links to their notes; a link to no note keeps its words', () => {
  expect(
    wikiAsMarkdown(
      'Ver [[rules|career/linkedin/posts/rules.md]] e [[publicacao-automatica-no-linkedin]] e [[a_b]] `[[x]]`',
      NOTES,
      'tasks/fluxo.md',
    ),
  ).toBe(
    'Ver [rules](../career/linkedin/posts/rules.md) e [publicacao-automatica-no-linkedin](publicacao-automatica-no-linkedin.md) e a\\_b `[[x]]`',
  );
});

test('the note reads with its headings, lists and links', () => {
  const source =
    '# Fluxo dos posts\r\n\r\nO quadro mostra cada post.\r\nVer também [[rules|career/linkedin/posts/rules.md]].\r\n\r\n- 02:00: os textos\r\n- 03:00: as artes\r\n### Mais **um** ##';
  expect(previewHtml(source, NOTES, 'tasks/fluxo.md')).toBe(
    '<h2>Fluxo dos posts</h2><p>O quadro mostra cada post.<br>Ver também <a href="../career/linkedin/posts/rules.md">rules</a>.</p><ul><li>02:00: os textos</li><li>03:00: as artes</li></ul><h4>Mais <strong>um</strong></h4>',
  );
  expect(previewHtml('###### a', [], '', 3)).toBe('<h6>a</h6>');
});

test('code stays as it was written, even unclosed', () => {
  expect(previewHtml('a\n```js\n<b> [[x]]\n~~~\n```\nb')).toBe(
    '<p>a</p><pre><code>&lt;b&gt; [[x]]\n~~~</code></pre><p>b</p>',
  );
  expect(previewHtml('~~~\nx')).toBe('<pre><code>x</code></pre>');
  expect(previewHtml('')).toBe('');
});
