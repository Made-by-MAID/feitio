import { nextOptionIndex } from '../../combobox/calculations/combobox-search.ts';
import { escapeHtml } from '../../text/calculations/rich-html.ts';
import { linkRange, matchingNotes, noteLink, typedLink } from '../calculations/link-picker.ts';
import { brokenLinks } from '../calculations/note-links.ts';
import { previewHtml } from '../calculations/preview.ts';
import { brokenSummary, markedSourceHtml, withLineEnd } from '../calculations/source-text.ts';
import type { MarkdownView, Note } from '../data/markdown-editor.ts';

/** What feitio-markdown-change says: the text, byte for byte as it is saved. */
export interface MarkdownChangeDetail {
  value: string;
}

const wired = new WeakSet<HTMLElement>();

/**
 * Wires every MarkdownEditor under root (root itself included), each only once: the views, Tab and
 * Esc, the list of notes after "[[", the broken links marked and counted, the preview, and the text
 * in the hidden field. A change says so in a feitio-markdown-change event.
 */
export function wireMarkdownEditors(window: Window, root: ParentNode): void {
  const editors = [...root.querySelectorAll<HTMLElement>('.feitio-markdown-editor')];
  if ((root as Element).matches?.('.feitio-markdown-editor')) editors.unshift(root as HTMLElement);
  for (const editor of editors) {
    if (wired.has(editor)) continue;
    const source = editor.querySelector<HTMLTextAreaElement>('textarea.source');
    const marks = editor.querySelector<HTMLElement>('.marks');
    const preview = editor.querySelector<HTMLElement>('.preview');
    const broken = editor.querySelector<HTMLElement>('.broken');
    if (!source || !marks || !preview || !broken) continue;
    wired.add(editor);
    wireOne(window, { editor, source, marks, preview, broken });
  }
}

interface EditorParts {
  editor: HTMLElement;
  source: HTMLTextAreaElement;
  marks: HTMLElement;
  preview: HTMLElement;
  broken: HTMLElement;
}

function wireOne(window: Window, parts: EditorParts): void {
  const { editor, source, marks, preview, broken } = parts;
  const pick = editor.querySelector<HTMLElement>('.pick');
  const list = pick?.querySelector<HTMLElement>('[role="listbox"]');
  const note = pick?.querySelector<HTMLElement>('.note');
  const hidden = editor.querySelector<HTMLInputElement>(':scope > input[type="hidden"]');
  const options = [...(list?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
  const notes: Note[] = options.map((o) => ({
    name: o.dataset.name ?? '',
    path: o.dataset.path ?? '',
  }));
  const from = editor.dataset.path ?? '';
  const end = editor.dataset.lineEnd === 'crlf' ? '\r\n' : '\n';
  const level = Number(editor.dataset.level) || 2;
  let saved = withLineEnd(source.value, end);
  // The preview came rendered with the text; an empty one is drawn when first seen.
  let previewed: string | undefined = preview.innerHTML ? source.value : undefined;
  let leaving = false;
  let dismissed: number | undefined;
  let typed: { start: number; query: string } | undefined;
  let shown: HTMLElement[] = [];
  let active: HTMLElement | undefined;

  function view(): MarkdownView {
    return (editor.dataset.view as MarkdownView | undefined) ?? 'write';
  }

  function showPreview(): void {
    if (view() === 'write' || previewed === source.value) return;
    previewed = source.value;
    preview.innerHTML = previewHtml(source.value, notes, from, level);
  }

  function sync(): void {
    const found = brokenLinks(source.value, notes, from);
    marks.innerHTML = markedSourceHtml(source.value, found);
    marks.scrollTop = source.scrollTop;
    const summary = brokenSummary(
      found,
      editor.dataset.brokenOne ?? '',
      editor.dataset.brokenMany ?? '',
    );
    if (broken.textContent !== summary) broken.textContent = summary;
    showPreview();
    const value = withLineEnd(source.value, end);
    if (hidden) hidden.value = value;
    if (value === saved) return;
    saved = value;
    const detail: MarkdownChangeDetail = { value };
    const Custom = (window as Window & { CustomEvent: typeof CustomEvent }).CustomEvent;
    editor.dispatchEvent(new Custom('feitio-markdown-change', { bubbles: true, detail }));
  }

  function setView(next: MarkdownView): void {
    editor.dataset.view = next;
    for (const button of editor.querySelectorAll<HTMLElement>('.views [data-view]'))
      button.setAttribute('aria-pressed', String(button.dataset.view === next));
    showPreview();
  }

  /** Writes text over the selection, as typing would (undo keeps it where the browser can). */
  function write(text: string, start: number, stop: number): void {
    source.focus();
    source.setSelectionRange(start, stop);
    const doc = window.document as Document & {
      execCommand?: (command: string, ui: boolean, value: string) => boolean;
    };
    if (doc.execCommand?.('insertText', false, text)) return;
    source.setRangeText(text, start, stop, 'end');
    const Plain = (window as Window & { Event: typeof Event }).Event;
    source.dispatchEvent(new Plain('input', { bubbles: true }));
  }

  function setActive(option: HTMLElement | undefined): void {
    active = option;
    for (const o of options) o.setAttribute('aria-selected', String(o === option));
    if (option) {
      source.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView?.({ block: 'nearest' });
    } else source.removeAttribute('aria-activedescendant');
  }

  function close(): void {
    if (!pick || pick.hidden) return;
    pick.hidden = true;
    typed = undefined;
    setActive(undefined);
  }

  /** Puts the list under the caret: the layer, cut at the caret, says where it is. */
  function place(): void {
    if (!pick) return;
    const spot = window.document.createElement('span');
    marks.innerHTML = escapeHtml(source.value.slice(0, source.selectionStart));
    marks.append(spot);
    marks.scrollTop = source.scrollTop;
    const box = editor.getBoundingClientRect();
    const at = spot.getBoundingClientRect();
    const room = Math.max(0, editor.clientWidth - pick.offsetWidth);
    pick.style.top = `${Math.round(at.bottom - box.top + 4)}px`;
    pick.style.left = `${Math.round(Math.min(Math.max(0, at.left - box.left), room))}px`;
    marks.innerHTML = markedSourceHtml(source.value, brokenLinks(source.value, notes, from));
    marks.scrollTop = source.scrollTop;
  }

  function open(query: string): void {
    if (!pick || !note) return;
    const matching = new Set(matchingNotes(notes, query).map((n) => n.path));
    shown = options.filter((o) => matching.has(o.dataset.path ?? ''));
    for (const o of options) o.hidden = !shown.includes(o);
    note.textContent = shown.length
      ? `${shown.length === 1 ? (editor.dataset.pickOne ?? '') : (editor.dataset.pickCount ?? '').replace('{n}', String(shown.length))} · ${editor.dataset.pickHint ?? ''}`
      : (editor.dataset.pickNothing ?? '');
    const wasHidden = pick.hidden;
    pick.hidden = false;
    setActive(active && shown.includes(active) ? active : shown[0]);
    if (wasHidden) place();
  }

  /** After typing: the list opens while a link is being typed, unless Esc closed it for this one. */
  function follow(): void {
    if (!pick) return;
    typed = typedLink(source.value.slice(0, source.selectionStart));
    if (!typed || source.selectionStart !== source.selectionEnd) {
      dismissed = typed ? dismissed : undefined;
      close();
      return;
    }
    if (typed.start === dismissed) return;
    const query = typed.query;
    const start = typed.start;
    open(query);
    typed = { start, query };
  }

  function choose(option: HTMLElement): void {
    if (!typed) return;
    const chosen = notes[options.indexOf(option)] as Note;
    const [start, stop] = linkRange(source.value, typed.start, source.selectionStart);
    close();
    write(noteLink(chosen, from), start, stop);
  }

  source.addEventListener('input', () => {
    sync();
    follow();
  });
  source.addEventListener('scroll', () => {
    marks.scrollTop = source.scrollTop;
  });
  source.addEventListener('blur', close);
  source.addEventListener('click', follow);

  source.addEventListener('keydown', (event) => {
    const open = Boolean(pick && !pick.hidden);
    if (open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      const next = nextOptionIndex(event.key, active ? shown.indexOf(active) : -1, shown.length);
      if (next !== undefined) setActive(shown[next]);
      return;
    }
    if (open && event.key === 'Enter' && active) {
      event.preventDefault();
      choose(active);
      return;
    }
    if (event.key === 'Escape') {
      if (open) {
        event.preventDefault();
        dismissed = typed?.start;
        close();
      } else leaving = true;
      return;
    }
    if (
      event.key === 'Tab' &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      close();
      if (leaving) {
        leaving = false;
        return;
      }
      event.preventDefault();
      write('  ', source.selectionStart, source.selectionEnd);
      return;
    }
    if (!['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) leaving = false;
    if (
      open &&
      (event.key === 'ArrowLeft' ||
        event.key === 'ArrowRight' ||
        event.key === 'Home' ||
        event.key === 'End')
    )
      window.setTimeout(follow, 0);
  });

  if (list) {
    // The list keeps the focus in the field: a click links without leaving it.
    list.addEventListener('mousedown', (event) => event.preventDefault());
    list.addEventListener('click', (event) => {
      const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
      if (option) choose(option);
    });
  }

  for (const button of editor.querySelectorAll<HTMLElement>('.views [data-view]'))
    button.addEventListener('click', () => setView(button.dataset.view as MarkdownView));

  // The text as it started: the field (always "\n") and the file's own line ends.
  if (hidden) hidden.value = saved;
}
