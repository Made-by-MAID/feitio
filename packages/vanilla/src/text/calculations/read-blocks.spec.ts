import { expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { writeMarkdown } from './markdown.ts';
import { marksOf, readBlocks } from './read-blocks.ts';
import { activeTools } from './tool-state.ts';

function html(markup: string): HTMLElement {
  const window = new Window();
  window.document.body.innerHTML = `<div id="area">${markup}</div>`;
  return window.document.getElementById('area') as unknown as HTMLElement;
}

test('the editor’s own HTML reads back as the Markdown it came from', () => {
  const area = html(
    '<p>Notes for the art of <strong>Pinned versions</strong>:</p><ul><li>a lock on a package</li><li>no screenshots of code</li></ul>',
  );
  expect(writeMarkdown(readBlocks(area))).toBe(
    'Notes for the art of **Pinned versions**:\n\n- a lock on a package\n- no screenshots of code',
  );
});

test('what a browser writes while typing: b, i, divs, nbsp and a trailing br', () => {
  const area = html(
    'First&nbsp;words <b>bold</b><i> italic</i><br><div>second&nbsp;&nbsp;line <br></div><div><br></div><ol><li>one</li><li><div>two</div><div>more</div><ul><li>nested</li></ul></li></ol>',
  );
  expect(readBlocks(area)).toEqual([
    {
      kind: 'paragraph',
      runs: [
        { text: 'First words ' },
        { text: 'bold', bold: true },
        { text: ' italic', italic: true },
      ],
    },
    { kind: 'paragraph', runs: [{ text: 'second line' }] },
    {
      kind: 'list',
      ordered: true,
      items: [[{ text: 'one' }], [{ text: 'two\nmore' }], [{ text: 'nested' }]],
    },
  ]);
});

test('pasting keeps only the forms it knows', () => {
  const area = html(
    '<meta charset="utf-8"><b style="font-weight:normal" id="docs"><span style="font-weight:700">Title</span><span style="font-style:italic"> slanted</span></b><h2>Heading</h2><script>alert(1)</script><style>p{}</style><img src="https://x.dev/p.png" alt="p"><p>See <a href="javascript:alert(1)">this</a> and <a href="https://x.dev/">that</a><button>x</button><!-- note --></p><table><tr><td>cell</td></tr></table><ul></ul><span>  </span>',
  );
  expect(readBlocks(area)).toEqual([
    {
      kind: 'paragraph',
      runs: [
        { text: 'Title', bold: true },
        { text: ' slanted', italic: true },
      ],
    },
    { kind: 'paragraph', runs: [{ text: 'Heading', bold: true }] },
    {
      kind: 'paragraph',
      runs: [{ text: 'See this and ' }, { text: 'that', href: 'https://x.dev/' }],
    },
    { kind: 'paragraph', runs: [{ text: 'cell' }] },
  ]);
});

test('spaces around line breaks, across runs, go', () => {
  const area = html('<p>a <br> <b>b </b> c<br><br></p>');
  expect(readBlocks(area)).toEqual([
    { kind: 'paragraph', runs: [{ text: 'a\n' }, { text: 'b ', bold: true }, { text: 'c' }] },
  ]);
});

test('a style decides over the tag, and a link inside a link keeps the outer address', () => {
  const area = html(
    '<a href="/a"><a href="/b">x</a></a><em style="font-style: normal">y</em><span style="font-weight: bolder">z</span>',
  );
  const outer = area.querySelector('a') as unknown as Element;
  expect(marksOf(outer, { href: '/x' })).toEqual({ href: '/x' });
  expect(marksOf(area.querySelector('em') as unknown as Element, {})).toEqual({});
  expect(marksOf(area.querySelector('span') as unknown as Element, {})).toEqual({ bold: true });
});

test('the tools are on where the caret is, and only inside the area', () => {
  const area = html(
    '<ul><li><b>a <a href="https://x.dev/"><i>link</i></a></b></li></ul><p>plain</p>',
  );
  const italic = area.querySelector('i')?.firstChild as unknown as Node;
  expect(activeTools(italic, area)).toEqual({ bold: true, italic: true, list: true, link: true });
  const plain = area.querySelector('p')?.firstChild as unknown as Node;
  expect(activeTools(plain, area)).toEqual({
    bold: false,
    italic: false,
    list: false,
    link: false,
  });
  expect(activeTools(area, area)).toEqual({ bold: false, italic: false, list: false, link: false });
  const outside = area.ownerDocument.body as unknown as Node;
  expect(activeTools(outside, area).bold).toBe(false);
  expect(activeTools(null, area).bold).toBe(false);
});

test('a space on both sides of a change of style is kept once', () => {
  expect(readBlocks(html('<p>Keep <b> both</b> words</p>'))).toEqual([
    {
      kind: 'paragraph',
      runs: [{ text: 'Keep ' }, { text: 'both', bold: true }, { text: ' words' }],
    },
  ]);
});

test('a space before a line break that opens a change of style goes', () => {
  expect(readBlocks(html('<p>Keep <b><br>both</b></p>'))).toEqual([
    { kind: 'paragraph', runs: [{ text: 'Keep' }, { text: '\nboth', bold: true }] },
  ]);
});
