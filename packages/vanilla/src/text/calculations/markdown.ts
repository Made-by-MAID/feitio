import type { Block, Run } from '../data/rich-text.ts';
import { safeHref } from './safe-href.ts';

/** A run's forms, without its text. */
export type Marks = Omit<Run, 'text'>;

const PUNCTUATION = /[!-/:-@[-`{-~]/;
const BULLET = /^\s{0,3}[-*+]\s+(.*)$/;
const NUMBERED = /^\s{0,3}\d{1,9}[.)]\s+(.*)$/;
const WORD = /[\p{L}\p{N}]/u;

/** A run with only the forms it has: no false flags, no empty address. */
function run(text: string, marks: Marks): Run {
  return {
    text,
    ...(marks.bold ? { bold: true } : {}),
    ...(marks.italic ? { italic: true } : {}),
    ...(marks.href ? { href: marks.href } : {}),
  };
}

/** Whether two runs carry the same forms, so they can be one. */
export function sameMarks(a: Marks, b: Marks): boolean {
  return (
    Boolean(a.bold) === Boolean(b.bold) &&
    Boolean(a.italic) === Boolean(b.italic) &&
    a.href === b.href
  );
}

/** Joins neighbors with the same forms and drops empty runs. */
export function mergeRuns(runs: Run[]): Run[] {
  const merged: Run[] = [];
  for (const each of runs) {
    if (each.text === '') continue;
    const last = merged[merged.length - 1];
    if (last && sameMarks(last, each)) last.text += each.text;
    else merged.push(run(each.text, each));
  }
  return merged;
}

/** Where a closing delimiter is, after from, or -1: not escaped, not after a space, not empty. */
function closingAt(text: string, from: number, delimiter: string): number {
  let at = from;
  while (at < text.length) {
    if (text[at] === '\\') {
      at += 2;
      continue;
    }
    const closes =
      text.startsWith(delimiter, at) &&
      at > from &&
      !/\s/.test(text[at - 1] ?? '') &&
      !(delimiter[0] === '_' && WORD.test(text[at + delimiter.length] ?? ''));
    if (closes) return at;
    at += 1;
  }
  return -1;
}

/** Where the "]" that closes the "[" at open is, or -1. */
function bracketAt(text: string, open: number): number {
  let depth = 0;
  for (let at = open; at < text.length; at += 1) {
    const c = text[at];
    if (c === '\\') at += 1;
    else if (c === '[') depth += 1;
    else if (c === ']') {
      depth -= 1;
      if (depth === 0) return at;
    }
  }
  return -1;
}

/**
 * The runs of a line of Markdown: **bold**, *italic* (or _italic_), ***both***, [links](address) and
 * backslash escapes. A link whose address is not safe keeps its words and loses the address. Anything
 * else (HTML, images, code) stays as the text it is.
 */
export function parseInline(text: string, marks: Marks = {}): Run[] {
  const runs: Run[] = [];
  let plain = '';
  function flush(): void {
    if (plain) runs.push(run(plain, marks));
    plain = '';
  }
  let at = 0;
  while (at < text.length) {
    const c = text[at] as string;
    const next = text[at + 1] ?? '';
    if (c === '\\' && PUNCTUATION.test(next)) {
      plain += next;
      at += 2;
      continue;
    }
    if (c === '[' && !marks.href) {
      const close = bracketAt(text, at);
      const end = close > 0 && text[close + 1] === '(' ? text.indexOf(')', close + 2) : -1;
      if (end > 0) {
        flush();
        const address =
          text
            .slice(close + 2, end)
            .trim()
            .split(/\s+/)[0] ?? '';
        const href = safeHref(address);
        runs.push(...parseInline(text.slice(at + 1, close), href ? { ...marks, href } : marks));
        at = end + 1;
        continue;
      }
    }
    if (c === '*' || c === '_') {
      let count = 1;
      while (count < 3 && text[at + count] === c) count += 1;
      const delimiter = c.repeat(count);
      const opens =
        !/\s/.test(text[at + count] ?? ' ') && !(c === '_' && WORD.test(text[at - 1] ?? ''));
      const close = opens ? closingAt(text, at + count, delimiter) : -1;
      if (close > 0) {
        flush();
        const inner = {
          ...marks,
          ...(count !== 1 ? { bold: true } : {}),
          ...(count !== 2 ? { italic: true } : {}),
        };
        runs.push(...parseInline(text.slice(at + count, close), inner));
        at = close + count;
        continue;
      }
      plain += delimiter;
      at += count;
      continue;
    }
    plain += c;
    at += 1;
  }
  flush();
  return mergeRuns(runs);
}

/**
 * The blocks of a Markdown text: paragraphs (a line break inside one is kept), lists with "-", "*" or
 * "+", and numbered lists. A blank line ends a block; a line under a list item continues it.
 */
export function parseMarkdown(markdown: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | undefined;
  function endParagraph(): void {
    const runs = parseInline(paragraph.join('\n'));
    if (runs.length) blocks.push({ kind: 'paragraph', runs });
    paragraph = [];
  }
  function endList(): void {
    const items = (list?.items ?? []).map((item) => parseInline(item)).filter((r) => r.length);
    if (list && items.length) blocks.push({ kind: 'list', ordered: list.ordered, items });
    list = undefined;
  }
  for (const line of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    if (line.trim() === '') {
      endParagraph();
      endList();
      continue;
    }
    const bullet = BULLET.exec(line);
    const numbered = bullet ? null : NUMBERED.exec(line);
    const item = bullet ?? numbered;
    if (item) {
      endParagraph();
      if (list?.ordered !== Boolean(numbered)) {
        endList();
        list = { ordered: Boolean(numbered), items: [] };
      }
      list?.items.push((item[1] ?? '').trim());
    } else if (list && list.items.length > 0) {
      list.items[list.items.length - 1] += `\n${line.trim()}`;
    } else {
      paragraph.push(line.trim());
    }
  }
  endParagraph();
  endList();
  return blocks;
}

/** The characters Markdown would read as forms, escaped. */
function escapeText(text: string): string {
  return text.replace(/[\\*_[\]]/g, '\\$&');
}

/** A line that starts like a list item ("- ", "+ ", "1. ") but is text gets its marker escaped. */
function escapeLineStarts(text: string): string {
  return text
    .split('\n')
    .map((line) =>
      line.replace(/^(\s*)([-+])(\s)/, '$1\\$2$3').replace(/^(\s*\d+)([.)])(\s)/, '$1\\$2$3'),
    )
    .join('\n');
}

/** A run with its markers; spaces and line breaks at its edges stay outside them. */
function writeMarked(each: Run): string {
  const text = escapeText(each.text);
  const marker = each.bold && each.italic ? '***' : each.bold ? '**' : each.italic ? '*' : '';
  const core = text.trim();
  if (!marker || !core) return text;
  const start = text.indexOf(core);
  return `${text.slice(0, start)}${marker}${core}${marker}${text.slice(start + core.length)}`;
}

/** A link's address, with what would end it early encoded. */
function writeAddress(href: string): string {
  return href.replace(/\(/g, '%28').replace(/\)/g, '%29');
}

/** The Markdown of some runs: links around their words, forms around each run. */
export function writeInline(runs: Run[]): string {
  const merged = mergeRuns(runs);
  let out = '';
  let at = 0;
  while (at < merged.length) {
    const each = merged[at] as Run;
    if (each.href) {
      const inside: Run[] = [];
      while (merged[at]?.href === each.href) {
        const { href: _, ...plain } = merged[at] as Run;
        inside.push(plain);
        at += 1;
      }
      out += `[${writeInline(inside)}](${writeAddress(each.href)})`;
      continue;
    }
    out += writeMarked(each);
    at += 1;
  }
  return out.replace(/\n{2,}/g, '\n').replace(/^\n+|\n+$/g, '');
}

/** The Markdown of some blocks, a blank line between them; parseMarkdown reads it back the same. */
export function writeMarkdown(blocks: Block[]): string {
  return blocks
    .map((block) => {
      if (block.kind === 'paragraph') return escapeLineStarts(writeInline(block.runs));
      return block.items
        .map((item, i) => {
          const marker = block.ordered ? `${i + 1}.` : '-';
          const indent = ' '.repeat(marker.length + 1);
          return `${marker} ${escapeLineStarts(writeInline(item)).split('\n').join(`\n${indent}`)}`;
        })
        .join('\n');
    })
    .filter(Boolean)
    .join('\n\n');
}
