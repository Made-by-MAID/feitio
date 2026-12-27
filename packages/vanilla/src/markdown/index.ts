import { wireMarkdownEditors } from './actions/wire-markdown-editors.ts';

export type { MarkdownChangeDetail } from './actions/wire-markdown-editors.ts';
export { linkRange, matchingNotes, noteLink, typedLink } from './calculations/link-picker.ts';
export { brokenLinks, findLinks, linkedNote } from './calculations/note-links.ts';
export { folderOf, relativePath, resolvePath } from './calculations/note-paths.ts';
export { previewHtml, wikiAsMarkdown } from './calculations/preview.ts';
export {
  brokenSummary,
  lineEndOf,
  markedSourceHtml,
  withLineEnd,
} from './calculations/source-text.ts';
export {
  MARKDOWN_EDITOR_WORDS,
  type MarkdownEditorWords,
  type MarkdownView,
  type Note,
  type NoteLink,
} from './data/markdown-editor.ts';

/**
 * The MarkdownEditors of a page, or of a part of it (or one, given as root): the views, Tab and Esc,
 * "[[" for a link to a note, the broken links marked and counted, and the text kept byte for byte in
 * the hidden field (feitio-markdown-change says when it changes).
 */
export function markdownEditors(window: Window, root: ParentNode = window.document): void {
  wireMarkdownEditors(window, root);
}
