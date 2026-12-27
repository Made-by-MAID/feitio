import type { Block, Run } from '../data/rich-text.ts';
import { type Marks, mergeRuns } from './markdown.ts';
import { safeHref } from './safe-href.ts';

/** What is never text: scripts, styles, pictures, media and form controls. */
const SKIPPED = new Set([
  'audio',
  'button',
  'canvas',
  'embed',
  'head',
  'iframe',
  'img',
  'input',
  'link',
  'math',
  'meta',
  'noscript',
  'object',
  'picture',
  'script',
  'select',
  'style',
  'svg',
  'template',
  'textarea',
  'title',
  'video',
]);

/** What starts a block of its own: it becomes a paragraph (headings in bold). */
const BLOCKS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'dd',
  'details',
  'div',
  'dl',
  'dt',
  'figcaption',
  'figure',
  'footer',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hr',
  'li',
  'main',
  'nav',
  'p',
  'pre',
  'section',
  'summary',
  'table',
  'td',
  'th',
  'tr',
]);

/**
 * The forms an element adds to the ones around it: b, strong and headings are bold, i and em italic,
 * a safe link keeps its address; a style's font-weight or font-style decides over the tag (a pasted
 * `<b style="font-weight:normal">` is not bold).
 */
export function marksOf(element: Element, around: Marks): Marks {
  const tag = element.tagName.toLowerCase();
  const style = element.getAttribute('style') ?? '';
  let bold = Boolean(around.bold) || tag === 'b' || tag === 'strong' || /^h[1-6]$/.test(tag);
  let italic = Boolean(around.italic) || tag === 'i' || tag === 'em';
  const weight = /font-weight\s*:\s*([\w-]+)/i.exec(style)?.[1]?.toLowerCase();
  if (weight) bold = weight === 'bold' || weight === 'bolder' || Number(weight) >= 600;
  const slant = /font-style\s*:\s*([\w-]+)/i.exec(style)?.[1]?.toLowerCase();
  if (slant) italic = slant === 'italic' || slant === 'oblique';
  const href =
    around.href ?? (tag === 'a' ? safeHref(element.getAttribute('href') ?? '') : undefined);
  return {
    ...(bold ? { bold: true } : {}),
    ...(italic ? { italic: true } : {}),
    ...(href ? { href } : {}),
  };
}

/** A paragraph's runs without spaces at its edges or around its line breaks. */
function tidy(runs: Run[]): Run[] {
  const merged = mergeRuns(runs);
  for (const each of merged) each.text = each.text.replace(/ *\n */g, '\n');
  for (let at = 1; at < merged.length; at += 1) {
    const before = merged[at - 1] as Run;
    const each = merged[at] as Run;
    if (before.text.endsWith(' ') && each.text.startsWith('\n'))
      before.text = before.text.trimEnd();
    if (/[ \n]$/.test(before.text) && each.text.startsWith(' ')) each.text = each.text.trimStart();
  }
  const first = merged[0];
  if (first) first.text = first.text.trimStart();
  const last = merged[merged.length - 1];
  if (last) last.text = last.text.trimEnd();
  return mergeRuns(merged).filter((each) => each.text.trim() !== '' || each.text.includes('\n'));
}

interface Reader {
  blocks: Block[];
  runs: Run[];
}

function endParagraph(reader: Reader): void {
  const runs = tidy(reader.runs);
  reader.runs = [];
  if (runs.length) reader.blocks.push({ kind: 'paragraph', runs });
}

function readItems(list: Element, marks: Marks): Run[][] {
  const items: Run[][] = [];
  for (const child of list.children) {
    let item: Run[] = [];
    for (const block of readWith(child, marks)) {
      if (block.kind === 'paragraph') {
        item = item.length ? mergeRuns([...item, { text: '\n' }, ...block.runs]) : block.runs;
        continue;
      }
      if (item.length) items.push(item);
      item = [];
      items.push(...block.items);
    }
    if (item.length) items.push(item);
  }
  return items;
}

function readNode(node: Node, marks: Marks, reader: Reader): void {
  if (node.nodeType === 3) {
    reader.runs.push({ ...marks, text: (node.nodeValue ?? '').replace(/\s+/g, ' ') });
    return;
  }
  if (node.nodeType !== 1) return;
  const element = node as Element;
  const tag = element.tagName.toLowerCase();
  if (SKIPPED.has(tag)) return;
  if (tag === 'br') {
    reader.runs.push({ ...marks, text: '\n' });
    return;
  }
  if (tag === 'ul' || tag === 'ol') {
    endParagraph(reader);
    const items = readItems(element, marks);
    if (items.length) reader.blocks.push({ kind: 'list', ordered: tag === 'ol', items });
    return;
  }
  const own = marksOf(element, marks);
  const block = BLOCKS.has(tag);
  if (block) endParagraph(reader);
  for (const child of element.childNodes) readNode(child, own, reader);
  if (block) endParagraph(reader);
}

function readWith(root: Node, marks: Marks): Block[] {
  const reader: Reader = { blocks: [], runs: [] };
  for (const child of root.childNodes) readNode(child, marks, reader);
  endParagraph(reader);
  return reader.blocks;
}

/**
 * The blocks of some HTML (the editor's own, or what was pasted): only the forms Feitio knows stay.
 * Text keeps its words; scripts, styles, pictures and controls go; any other element gives its text.
 */
export function readBlocks(root: Node): Block[] {
  return readWith(root, {});
}
