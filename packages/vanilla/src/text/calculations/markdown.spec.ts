import { expect, test } from 'bun:test';
import type { Block } from '../data/rich-text.ts';
import { mergeRuns, parseInline, parseMarkdown, writeInline, writeMarkdown } from './markdown.ts';

test('bold, italic, both and plain text become runs', () => {
  expect(parseInline('Notes for **Pinned versions**: *soon*, ***now***.')).toEqual([
    { text: 'Notes for ' },
    { text: 'Pinned versions', bold: true },
    { text: ': ' },
    { text: 'soon', italic: true },
    { text: ', ' },
    { text: 'now', bold: true, italic: true },
    { text: '.' },
  ]);
  expect(parseInline('_a_ and **b***c*')).toEqual([
    { text: 'a', italic: true },
    { text: ' and ' },
    { text: 'b', bold: true },
    { text: 'c', italic: true },
  ]);
});

test('a marker with no partner, around a space or inside a word stays text', () => {
  expect(parseInline('2 * 3 * 4')).toEqual([{ text: '2 * 3 * 4' }]);
  expect(parseInline('**open')).toEqual([{ text: '**open' }]);
  expect(parseInline('snake_case_name')).toEqual([{ text: 'snake_case_name' }]);
  expect(parseInline('*a *')).toEqual([{ text: '*a *' }]);
  expect(parseInline('**')).toEqual([{ text: '**' }]);
});

test('backslashes escape the forms', () => {
  expect(parseInline('\\*not\\* \\[x\\] a\\b')).toEqual([{ text: '*not* [x] a\\b' }]);
  expect(parseInline('**a \\** b**')).toEqual([{ text: 'a ** b', bold: true }]);
});

test('links keep a safe address; an unsafe one keeps only its words', () => {
  expect(parseInline('See [the **plan**](https://x.dev/p "Title") now')).toEqual([
    { text: 'See ' },
    { text: 'the ', href: 'https://x.dev/p' },
    { text: 'plan', bold: true, href: 'https://x.dev/p' },
    { text: ' now' },
  ]);
  expect(parseInline('[click](javascript:alert(1))')).toEqual([{ text: 'click)' }]);
  expect(parseInline('[a [b] c](/x)')).toEqual([{ text: 'a [b] c', href: '/x' }]);
  expect(parseInline('[no address] and [open')).toEqual([{ text: '[no address] and [open' }]);
  expect(parseInline('[a](/x')).toEqual([{ text: '[a](/x' }]);
});

test('HTML and pictures stay text: the view adds nothing', () => {
  expect(parseInline('<script>x</script> ![p](https://x.dev/p.png)')).toEqual([
    { text: '<script>x</script> !' },
    { text: 'p', href: 'https://x.dev/p.png' },
  ]);
});

test('paragraphs, line breaks, lists and numbered lists', () => {
  const blocks = parseMarkdown(
    'First line\nsecond line\n\n- a lock\n* no screenshots\n  of code\n+ third\n\n1. one\n2) two\n\nEnd\r\n',
  );
  expect(blocks).toEqual([
    { kind: 'paragraph', runs: [{ text: 'First line\nsecond line' }] },
    {
      kind: 'list',
      ordered: false,
      items: [[{ text: 'a lock' }], [{ text: 'no screenshots\nof code' }], [{ text: 'third' }]],
    },
    { kind: 'list', ordered: true, items: [[{ text: 'one' }], [{ text: 'two' }]] },
    { kind: 'paragraph', runs: [{ text: 'End' }] },
  ]);
});

test('a list right after a paragraph or another kind of list starts its own block; empty items go', () => {
  expect(parseMarkdown('Intro\n- a\n1. b\n-  \n')).toEqual([
    { kind: 'paragraph', runs: [{ text: 'Intro' }] },
    { kind: 'list', ordered: false, items: [[{ text: 'a' }]] },
    { kind: 'list', ordered: true, items: [[{ text: 'b' }]] },
  ]);
  expect(parseMarkdown('')).toEqual([]);
  expect(parseMarkdown('- \n\n**')).toEqual([{ kind: 'paragraph', runs: [{ text: '**' }] }]);
});

test('runs merge when their forms match and empty ones go', () => {
  expect(
    mergeRuns([{ text: 'a', bold: true }, { text: '' }, { text: 'b', bold: true }, { text: 'c' }]),
  ).toEqual([{ text: 'ab', bold: true }, { text: 'c' }]);
});

test('writing puts the markers around the words, never around the spaces', () => {
  expect(
    writeInline([
      { text: 'Notes for ' },
      { text: ' Pinned ', bold: true },
      { text: 'both', bold: true, italic: true },
      { text: ' ', italic: true },
      { text: 'it', italic: true },
      { text: 'see', href: 'https://x.dev/a(b)' },
      { text: ' this', href: 'https://x.dev/a(b)', bold: true },
      { text: '\n\n\nnext\n' },
    ]),
  ).toBe('Notes for  **Pinned** ***both*** *it*[see **this**](https://x.dev/a%28b%29)\nnext');
});

test('text that looks like a form is escaped', () => {
  expect(
    writeMarkdown([
      {
        kind: 'paragraph',
        runs: [{ text: '- not a list\n2. not a number\n*stars* [brackets] \\ _u_' }],
      },
    ]),
  ).toBe('\\- not a list\n2\\. not a number\n\\*stars\\* \\[brackets\\] \\\\ \\_u\\_');
});

test('what is written reads back the same', () => {
  const blocks: Block[] = [
    {
      kind: 'paragraph',
      runs: [
        { text: 'Notes for the art of ' },
        { text: 'Pinned versions', bold: true },
        { text: ':\n' },
        { text: 'next', italic: true },
        { text: 'both', bold: true, italic: true },
        { text: ' and ' },
        { text: 'a link', href: 'https://x.dev/' },
      ],
    },
    {
      kind: 'list',
      ordered: false,
      items: [[{ text: 'a lock on a package' }], [{ text: '- dash\nand more' }]],
    },
    { kind: 'list', ordered: true, items: [[{ text: 'one', bold: true }], [{ text: '2. two' }]] },
    { kind: 'paragraph', runs: [{ text: '' }] },
  ];
  const markdown = writeMarkdown(blocks);
  expect(markdown).toBe(
    'Notes for the art of **Pinned versions**:\n*next****both*** and [a link](https://x.dev/)\n\n- a lock on a package\n- \\- dash\n  and more\n\n1. **one**\n2. 2\\. two',
  );
  expect(parseMarkdown(markdown)).toEqual(blocks.slice(0, 3));
  expect(writeMarkdown(parseMarkdown(markdown))).toBe(markdown);
});
