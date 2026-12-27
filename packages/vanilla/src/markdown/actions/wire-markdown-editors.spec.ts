import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import { wireMarkdownEditors } from './wire-markdown-editors.ts';

function editorHtml(value: string, crlf = false): string {
  return `<div class="feitio-markdown-editor" id="ed" data-view="write" data-path="tasks/fluxo.md" data-level="2"${crlf ? ' data-line-end="crlf"' : ''} data-broken-one="{n} link to no note: {names}" data-broken-many="{n} links to no note: {names}" data-pick-one="1 note" data-pick-count="{n} notes" data-pick-nothing="No note" data-pick-hint="Enter links">
<div class="bar"><div class="views" role="group" aria-label="View"><button type="button" data-view="write" aria-pressed="true">Write</button><button type="button" data-view="preview" aria-pressed="false">Preview</button><button type="button" data-view="side" aria-pressed="false">Side by side</button></div><span class="kind">Markdown</span></div>
<div class="panes"><div class="write"><div class="marks" aria-hidden="true"></div><textarea id="ed-source" class="source">${value}</textarea></div><div class="preview feitio-rich-text"></div></div>
<p class="broken" id="ed-broken" aria-live="polite"></p>
<div class="pick" hidden><div class="options" role="listbox" id="ed-notes"><div role="option" id="ed-note-0" data-name="publicacao" data-path="tasks/publicacao.md">publicacao</div><div role="option" id="ed-note-1" data-name="rules" data-path="career/rules.md">rules</div></div><p class="note" role="status"></p></div>
<input type="hidden" name="note" value="">
</div>`;
}

function page(value: string, crlf = false) {
  const window = new HappyWindow();
  window.document.body.innerHTML = editorHtml(value, crlf);
  wireMarkdownEditors(window as unknown as Window, window.document as unknown as Document);
  wireMarkdownEditors(window as unknown as Window, window.document as unknown as Document);
  const doc = window.document as unknown as Document;
  const editor = doc.getElementById('ed') as HTMLElement;
  const source = doc.getElementById('ed-source') as HTMLTextAreaElement;
  const hidden = editor.querySelector('input[name="note"]') as HTMLInputElement;
  const pick = editor.querySelector('.pick') as HTMLElement;
  function type(text: string): void {
    const at = source.selectionStart;
    source.setRangeText(text, at, source.selectionEnd, 'end');
    source.dispatchEvent(new window.Event('input', { bubbles: true }) as unknown as Event);
  }
  function key(name: string, more: Record<string, boolean> = {}): boolean {
    const event = new window.KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
      ...more,
    }) as unknown as KeyboardEvent;
    source.dispatchEvent(event);
    return event.defaultPrevented;
  }
  return { window, editor, source, hidden, pick, type, key };
}

test('the hidden field holds the text as typed, with the file’s own line ends', () => {
  const { window, editor, source, hidden, type } = page('# Fluxo\n\nTexto', true);
  expect(hidden.value).toBe('# Fluxo\r\n\r\nTexto');
  const told: string[] = [];
  editor.addEventListener('feitio-markdown-change', (event) =>
    told.push((event as CustomEvent<{ value: string }>).detail.value),
  );
  source.setSelectionRange(source.value.length, source.value.length);
  type('\n  *sem* reformatar  ');
  expect(hidden.value).toBe('# Fluxo\r\n\r\nTexto\r\n  *sem* reformatar  ');
  expect(told).toEqual(['# Fluxo\r\n\r\nTexto\r\n  *sem* reformatar  ']);
  source.dispatchEvent(new window.Event('input') as unknown as Event);
  expect(told).toHaveLength(1);
});

test('a link to no note is marked and counted; fixing it clears both', () => {
  const { editor, source, type } = page('Ver [[fluxo-antigo]] e [[rules]].');
  const broken = editor.querySelector('.broken') as HTMLElement;
  const marks = editor.querySelector('.marks') as HTMLElement;
  source.setSelectionRange(0, 0);
  type('');
  expect(broken.textContent).toBe('1 link to no note: fluxo-antigo');
  expect(marks.innerHTML).toBe('Ver <mark>[[fluxo-antigo]]</mark> e [[rules]].');
  source.value = 'Ver [[publicacao]] e [[rules]].';
  type('');
  expect(broken.textContent).toBe('');
  expect(marks.querySelector('mark')).toBeNull();
});

test('the views: the preview follows the text, Write hides it', () => {
  const { editor, source, type } = page('# Fluxo\n\n[[rules]]');
  const preview = editor.querySelector('.preview') as HTMLElement;
  const [, toPreview, toSide] = [...editor.querySelectorAll<HTMLButtonElement>('.views button')];
  toPreview?.click();
  expect(editor.dataset.view).toBe('preview');
  expect(toPreview?.getAttribute('aria-pressed')).toBe('true');
  expect(preview.innerHTML).toBe('<h2>Fluxo</h2><p><a href="../career/rules.md">rules</a></p>');
  toSide?.click();
  source.setSelectionRange(0, 0);
  type('Nova ');
  expect(preview.innerHTML.startsWith('<p>Nova # Fluxo</p>')).toBe(true);
});

test('Tab writes two spaces; Esc then Tab leaves; Shift+Tab always leaves', () => {
  const { source, key, hidden } = page('a');
  source.setSelectionRange(0, 0);
  expect(key('Tab')).toBe(true);
  expect(hidden.value).toBe('  a');
  expect(key('Escape')).toBe(false);
  expect(key('Shift')).toBe(false);
  expect(key('Tab')).toBe(false);
  expect(key('Tab')).toBe(true);
  expect(key('Escape')).toBe(false);
  key('a');
  expect(key('Tab')).toBe(true);
  expect(key('Tab', { shiftKey: true })).toBe(false);
});

test('"[[" lists the notes; the arrows choose and Enter writes a relative link', () => {
  const { source, pick, type, key, hidden } = page('Ver ');
  source.setSelectionRange(4, 4);
  type('[[');
  expect(pick.hidden).toBe(false);
  const options = [...pick.querySelectorAll<HTMLElement>('[role="option"]')];
  expect(options.map((o) => o.hidden)).toEqual([false, false]);
  expect(source.getAttribute('aria-activedescendant')).toBe('ed-note-0');
  expect((pick.querySelector('.note') as HTMLElement).textContent).toBe('2 notes · Enter links');
  type('ru');
  expect(options.map((o) => o.hidden)).toEqual([true, false]);
  expect((pick.querySelector('.note') as HTMLElement).textContent).toBe('1 note · Enter links');
  expect(source.getAttribute('aria-activedescendant')).toBe('ed-note-1');
  key('ArrowDown');
  expect(source.getAttribute('aria-activedescendant')).toBe('ed-note-1');
  expect(key('Enter')).toBe(true);
  expect(hidden.value).toBe('Ver [rules](../career/rules.md)');
  expect(pick.hidden).toBe(true);
  expect(source.hasAttribute('aria-activedescendant')).toBe(false);
});

test('Esc keeps what was typed and the list stays shut for that link', () => {
  const { window, source, pick, type, key, hidden } = page('');
  type('[[xyz');
  expect(pick.hidden).toBe(false);
  expect((pick.querySelector('.note') as HTMLElement).textContent).toBe('No note');
  expect(key('Enter')).toBe(false);
  expect(key('Escape')).toBe(true);
  expect(pick.hidden).toBe(true);
  type('w');
  expect(pick.hidden).toBe(true);
  expect(hidden.value).toBe('[[xyzw');
  type(']] e [[');
  expect(pick.hidden).toBe(false);
  key('ArrowUp');
  expect(source.getAttribute('aria-activedescendant')).toBe('ed-note-1');
  source.dispatchEvent(new window.Event('blur') as unknown as Event);
  expect(pick.hidden).toBe(true);
});

test('a click on a note links it, keeping the "]]" from doubling', () => {
  const { window, source, pick, hidden } = page('[[pu]]');
  source.setSelectionRange(4, 4);
  source.dispatchEvent(new window.Event('click') as unknown as Event);
  expect(pick.hidden).toBe(false);
  const option = pick.querySelector('#ed-note-0') as HTMLElement;
  const down = new window.MouseEvent('mousedown', { bubbles: true, cancelable: true });
  option.dispatchEvent(down as unknown as Event);
  expect(down.defaultPrevented).toBe(true);
  option.click();
  expect(hidden.value).toBe('[publicacao](publicacao.md)');
  source.setSelectionRange(0, 2);
  source.dispatchEvent(new window.Event('click') as unknown as Event);
  expect(pick.hidden).toBe(true);
});

test('an editor without its parts, or without notes, still works as far as it can', () => {
  const window = new HappyWindow();
  window.document.body.innerHTML =
    '<div class="feitio-markdown-editor"></div><div class="feitio-markdown-editor" id="b"><div class="marks"></div><textarea class="source">[[x]]</textarea><div class="preview"></div><p class="broken"></p></div>';
  const doc = window.document as unknown as Document;
  wireMarkdownEditors(window as unknown as Window, doc.getElementById('b') as HTMLElement);
  const source = doc.querySelector('textarea') as HTMLTextAreaElement;
  source.dispatchEvent(new window.Event('input') as unknown as Event);
  expect((doc.querySelector('.broken') as HTMLElement).textContent).toBe('');
  source.value = '[[';
  source.dispatchEvent(new window.Event('input') as unknown as Event);
  source.dispatchEvent(new window.Event('scroll') as unknown as Event);
  expect(doc.querySelector('.pick')).toBeNull();
});
