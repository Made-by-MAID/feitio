import type { Block, Run } from '../data/rich-text.ts';
import { mergeRuns, parseMarkdown } from './markdown.ts';

/** Text made safe to put inside HTML, attributes included. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function runHtml(each: Run): string {
  let html = escapeHtml(each.text).replace(/\n/g, '<br>');
  if (each.italic) html = `<em>${html}</em>`;
  if (each.bold) html = `<strong>${html}</strong>`;
  return html;
}

/** The HTML of some runs: strong, em, br, and a link around the runs that share its address. */
export function runsHtml(runs: Run[]): string {
  const merged = mergeRuns(runs);
  let html = '';
  let at = 0;
  while (at < merged.length) {
    const each = merged[at] as Run;
    if (!each.href) {
      html += runHtml(each);
      at += 1;
      continue;
    }
    let inside = '';
    while (merged[at]?.href === each.href) {
      inside += runHtml(merged[at] as Run);
      at += 1;
    }
    html += `<a href="${escapeHtml(each.href)}">${inside}</a>`;
  }
  return html;
}

/** The HTML of some blocks: p, ul and ol with li. Nothing else can come out of it. */
export function blocksHtml(blocks: Block[]): string {
  return blocks
    .map((block) => {
      if (block.kind === 'paragraph') return `<p>${runsHtml(block.runs)}</p>`;
      const tag = block.ordered ? 'ol' : 'ul';
      return `<${tag}>${block.items.map((item) => `<li>${runsHtml(item)}</li>`).join('')}</${tag}>`;
    })
    .join('');
}

/** Markdown as the HTML a RichTextView shows and a RichTextEditor starts with. */
export function markdownHtml(markdown: string): string {
  return blocksHtml(parseMarkdown(markdown));
}
