import { escapeHtml } from '../../text/calculations/rich-html.ts';
import type { NoteLink } from '../data/markdown-editor.ts';

/**
 * The source as the layer under the text draws it: the same characters, escaped, with each broken
 * link in a mark the wavy line goes under. A last line break gets a space, so the layer is as tall as
 * the field.
 */
export function markedSourceHtml(source: string, broken: NoteLink[]): string {
  let html = '';
  let at = 0;
  for (const link of broken) {
    html += `${escapeHtml(source.slice(at, link.start))}<mark>${escapeHtml(source.slice(link.start, link.end))}</mark>`;
    at = link.end;
  }
  html += escapeHtml(source.slice(at));
  return source.endsWith('\n') ? `${html} ` : html;
}

/** How the source ends its lines: "\r\n" when every break is one, otherwise "\n". */
export function lineEndOf(source: string): '\r\n' | '\n' {
  const crlf = source.split('\r\n').length - 1;
  const all = source.split('\n').length - 1;
  return crlf > 0 && crlf === all ? '\r\n' : '\n';
}

/**
 * The text as it is saved: a field always gives "\n", so a source that ended its lines with "\r\n"
 * gets them back, and nothing else changes.
 */
export function withLineEnd(text: string, end: '\r\n' | '\n'): string {
  return end === '\n' ? text : text.replace(/\r?\n/g, '\r\n');
}

/** What the words say about the broken links: how many, and which ones; nothing when none. */
export function brokenSummary(broken: NoteLink[], one: string, many: string): string {
  if (!broken.length) return '';
  const names = [...new Set(broken.map((link) => link.target))].join(', ');
  return (broken.length === 1 ? one : many)
    .replace('{n}', String(broken.length))
    .replace('{names}', names);
}
