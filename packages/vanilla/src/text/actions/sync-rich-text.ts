import { writeMarkdown } from '../calculations/markdown.ts';
import { readBlocks } from '../calculations/read-blocks.ts';
import { activeTools } from '../calculations/tool-state.ts';

/** What the feitio-rich-text-change event says: the text, as Markdown. */
export interface RichTextChangeDetail {
  markdown: string;
}

/**
 * Brings an editor in line with what its area holds: the Markdown in its hidden field, the
 * placeholder when it is empty, and which tools are on where the caret is. Sends
 * feitio-rich-text-change when the Markdown changed.
 */
export function syncRichText(window: Window, editor: HTMLElement): string {
  const area = editor.querySelector<HTMLElement>('.area');
  if (!area) return '';
  const markdown = writeMarkdown(readBlocks(area));
  area.toggleAttribute('data-empty', markdown === '');
  const field = editor.querySelector<HTMLInputElement>(':scope > input[type="hidden"]');
  if (field) field.value = markdown;
  const selection = window.getSelection();
  const tools = activeTools(selection?.anchorNode ?? null, area);
  for (const button of editor.querySelectorAll<HTMLElement>('.tools [data-tool]')) {
    const tool = button.dataset.tool as keyof typeof tools;
    button.setAttribute('aria-pressed', String(Boolean(tools[tool])));
  }
  if (editor.dataset.markdown !== markdown) {
    const first = editor.dataset.markdown === undefined;
    editor.dataset.markdown = markdown;
    if (!first) {
      const detail: RichTextChangeDetail = { markdown };
      const Custom = (window as Window & { CustomEvent: typeof CustomEvent }).CustomEvent;
      editor.dispatchEvent(new Custom('feitio-rich-text-change', { bubbles: true, detail }));
    }
  }
  return markdown;
}
