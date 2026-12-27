import type { Tool } from '../data/rich-text.ts';
import type { Marks } from './markdown.ts';
import { marksOf } from './read-blocks.ts';

/**
 * Which tools are on where the caret is: the forms of the elements around it, inside the editing
 * area only. Outside it, none.
 */
export function activeTools(node: Node | null, area: Node): Record<Tool, boolean> {
  const off = { bold: false, italic: false, list: false, link: false };
  const around: Element[] = [];
  let at: Node | null = node?.nodeType === 1 ? node : (node?.parentNode ?? null);
  while (at && at !== area) {
    around.unshift(at as Element);
    at = at.parentNode;
  }
  if (!at || !node) return off;
  let marks: Marks = {};
  for (const element of around) marks = marksOf(element, marks);
  return {
    bold: Boolean(marks.bold),
    italic: Boolean(marks.italic),
    list: around.some((element) => /^(ul|ol|li)$/i.test(element.tagName)),
    link: Boolean(marks.href),
  };
}

/**
 * Which tool of a toolbar takes the focus after a key (the arrows go round, Home and End go to the
 * ends), or undefined for any other key.
 */
export function nextTool(key: string, current: number, count: number): number | undefined {
  if (count === 0) return undefined;
  if (key === 'ArrowRight') return (current + 1) % count;
  if (key === 'ArrowLeft') return current <= 0 ? count - 1 : current - 1;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return undefined;
}

/** The tool a keyboard shortcut runs: Ctrl or Cmd with B, I or K, nothing with Alt. */
export function shortcutTool(event: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}): 'bold' | 'italic' | 'link' | undefined {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return undefined;
  const key = event.key.toLowerCase();
  if (key === 'b') return 'bold';
  if (key === 'i') return 'italic';
  if (key === 'k') return 'link';
  return undefined;
}
