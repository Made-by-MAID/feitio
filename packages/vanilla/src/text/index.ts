import { wireRichTexts } from './actions/wire-rich-texts.ts';

export type { RichTextChangeDetail } from './actions/sync-rich-text.ts';
export type { DiffFold, DiffLine } from './calculations/line-diff.ts';
export { diffLines, foldLines } from './calculations/line-diff.ts';
export { parseMarkdown, writeMarkdown } from './calculations/markdown.ts';
export { readBlocks } from './calculations/read-blocks.ts';
export { blocksHtml, escapeHtml, markdownHtml } from './calculations/rich-html.ts';
export { safeHref } from './calculations/safe-href.ts';
export type { Block, Run } from './data/rich-text.ts';

/**
 * The RichTextEditors of a page, or of a part of it: the tools, the shortcuts, pasting only the forms
 * it knows, and the Markdown kept in the hidden field (feitio-rich-text-change says when it changes).
 * RichTextView and DiffView need no script: their HTML comes from markdownHtml and diffLines.
 */
export function richTexts(window: Window, root: ParentNode = window.document): void {
  wireRichTexts(window, root);
}
