import { readBlocks } from '../calculations/read-blocks.ts';
import { blocksHtml, runsHtml } from '../calculations/rich-html.ts';

/**
 * Pastes only the forms the editor knows: pasted HTML is read in an inert document (no script runs, no
 * picture loads), kept to paragraphs, lists, bold, italic and safe links, and written back; plain text
 * stays plain text.
 */
export function pasteKnown(window: Window, event: ClipboardEvent): void {
  const data = event.clipboardData;
  if (!data) return;
  event.preventDefault();
  const html = data.getData('text/html');
  const document = window.document;
  if (!html) {
    document.execCommand('insertText', false, data.getData('text/plain'));
    return;
  }
  const parser = new (window as Window & { DOMParser: typeof DOMParser }).DOMParser();
  const pasted = parser.parseFromString(html, 'text/html');
  const blocks = readBlocks(pasted.body);
  const [first] = blocks;
  if (!first) return;
  const inline = blocks.length === 1 && first.kind === 'paragraph';
  document.execCommand('insertHTML', false, inline ? runsHtml(first.runs) : blocksHtml(blocks));
}
