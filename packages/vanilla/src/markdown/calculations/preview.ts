import { parseInline } from '../../text/calculations/markdown.ts';
import { escapeHtml, markdownHtml, runsHtml } from '../../text/calculations/rich-html.ts';
import type { Note } from '../data/markdown-editor.ts';
import { findLinks, linkedNote } from './note-links.ts';
import { relativePath } from './note-paths.ts';

const HEADING = /^ {0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;

/** Words escaped so Markdown reads them as words. */
function escapeWords(text: string): string {
  return text.replace(/[\\*_[\]`]/g, '\\$&');
}

/**
 * The source with its wiki links as Markdown links to the notes they name, relative to the note at
 * `from`; a wiki link to no note keeps only its words.
 */
export function wikiAsMarkdown(source: string, notes: Note[], from = ''): string {
  let out = source;
  for (const link of findLinks(source).reverse()) {
    if (link.kind !== 'wiki') continue;
    const note = linkedNote(link, notes, from);
    const words = escapeWords(link.label);
    const written = note ? `[${words}](${encodeURI(relativePath(from, note.path))})` : words;
    out = `${out.slice(0, link.start)}${written}${out.slice(link.end)}`;
  }
  return out;
}

/**
 * The note as it reads, from its Markdown: headings (from h`level` down), code blocks, and the rest
 * as a RichTextView shows it (paragraphs, lists, bold, italic, safe links). Wiki links become links
 * to their notes. HTML in the source stays text.
 */
export function previewHtml(source: string, notes: Note[] = [], from = '', level = 2): string {
  const lines = wikiAsMarkdown(source.replace(/\r\n?/g, '\n'), notes, from).split('\n');
  let html = '';
  let chunk: string[] = [];
  let code: { fence: string; lines: string[] } | undefined;
  function endChunk(): void {
    if (chunk.length) html += markdownHtml(chunk.join('\n'));
    chunk = [];
  }
  for (const line of lines) {
    const fence = FENCE.exec(line)?.[1];
    if (code) {
      if (fence && fence[0] === code.fence[0] && fence.length >= code.fence.length) {
        html += `<pre><code>${escapeHtml(code.lines.join('\n'))}</code></pre>`;
        code = undefined;
      } else code.lines.push(line);
      continue;
    }
    if (fence) {
      endChunk();
      code = { fence, lines: [] };
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      endChunk();
      const tag = `h${Math.min(6, level + (heading[1] ?? '#').length - 1)}`;
      html += `<${tag}>${runsHtml(parseInline(heading[2] ?? ''))}</${tag}>`;
      continue;
    }
    chunk.push(line);
  }
  endChunk();
  if (code) html += `<pre><code>${escapeHtml(code.lines.join('\n'))}</code></pre>`;
  return html;
}
