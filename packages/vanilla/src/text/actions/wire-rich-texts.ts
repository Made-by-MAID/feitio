import { nextTool, shortcutTool } from '../calculations/tool-state.ts';
import type { Tool } from '../data/rich-text.ts';
import { pasteKnown } from './paste-known.ts';
import { syncRichText } from './sync-rich-text.ts';
import { wireLinkField } from './wire-link-field.ts';

/** Editors already wired: an Astro script and a React hook may both see one. */
const wired = new WeakSet<HTMLElement>();

/** The browser's own editing commands for each tool but the link. */
const COMMANDS: Record<Exclude<Tool, 'link'>, string> = {
  bold: 'bold',
  italic: 'italic',
  list: 'insertUnorderedList',
};

/**
 * Wires every RichTextEditor under root, each once. The area is the browser's own editable text; the
 * tools (and Ctrl or Cmd with B, I and K) run the browser's commands on it, and after each change
 * the area is read back as Markdown, with only the forms Feitio knows. The toolbar is one stop for
 * Tab, its tools reached with the arrows; a tool keeps the caret where it was.
 */
export function wireRichTexts(window: Window, root: ParentNode): void {
  const document = window.document;
  const self = (root as Element).matches?.('.feitio-rich-text-editor') ? [root as HTMLElement] : [];
  for (const editor of [
    ...self,
    ...root.querySelectorAll<HTMLElement>('.feitio-rich-text-editor'),
  ]) {
    const area = editor.querySelector<HTMLElement>('.area');
    const tools = editor.querySelector<HTMLElement>('.tools');
    if (!area || !tools || wired.has(editor)) continue;
    wired.add(editor);
    let kept: Range | undefined;
    function keep(): void {
      const selection = window.getSelection();
      const range = selection?.rangeCount ? selection.getRangeAt(0) : undefined;
      if (range && area?.contains(range.commonAncestorContainer)) kept = range.cloneRange();
    }
    function restore(): void {
      area?.focus();
      const selection = window.getSelection();
      if (!kept || !selection) return;
      selection.removeAllRanges();
      selection.addRange(kept);
    }
    function changed(): void {
      syncRichText(window, editor);
    }
    const link = wireLinkField(window, editor, restore, changed);
    function run(tool: Tool): void {
      restore();
      if (tool === 'link') {
        const pressed = tools?.querySelector('[data-tool="link"]')?.getAttribute('aria-pressed');
        if (pressed !== 'true') {
          keep();
          link.open();
          return;
        }
        const anchor = window.getSelection()?.anchorNode;
        const element = anchor?.nodeType === 1 ? (anchor as Element) : anchor?.parentElement;
        const around = element?.closest('a');
        if (around && area?.contains(around)) window.getSelection()?.selectAllChildren(around);
        document.execCommand('unlink');
      } else document.execCommand(COMMANDS[tool]);
      changed();
    }
    area.addEventListener('focus', () => {
      document.execCommand('defaultParagraphSeparator', false, 'p');
    });
    area.addEventListener('input', changed);
    area.addEventListener('paste', (event) => {
      pasteKnown(window, event);
      changed();
    });
    // A dropped file would land as a picture the text cannot keep.
    area.addEventListener('drop', (event) => {
      if (event.dataTransfer?.files.length) event.preventDefault();
    });
    area.addEventListener('keydown', (event) => {
      const tool = shortcutTool(event);
      if (!tool) return;
      event.preventDefault();
      keep();
      run(tool);
    });
    document.addEventListener('selectionchange', () => {
      const anchor = window.getSelection()?.anchorNode;
      if (!anchor || !area.contains(anchor)) return;
      keep();
      changed();
    });
    // Pressing a tool with the mouse must not take the caret out of the text.
    tools.addEventListener('mousedown', (event) => event.preventDefault());
    tools.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLElement>('[data-tool]');
      if (button) run(button.dataset.tool as Tool);
    });
    tools.addEventListener('keydown', (event) => {
      const buttons = [...tools.querySelectorAll<HTMLElement>('[data-tool]')];
      const next = nextTool(
        event.key,
        buttons.indexOf(document.activeElement as HTMLElement),
        buttons.length,
      );
      if (next === undefined) return;
      event.preventDefault();
      for (const [at, button] of buttons.entries()) button.tabIndex = at === next ? 0 : -1;
      buttons[next]?.focus();
    });
    changed();
  }
}
