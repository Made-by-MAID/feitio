import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import { pasteKnown } from './paste-known.ts';
import { wireRichTexts } from './wire-rich-texts.ts';

const EDITOR = `<div class="feitio-rich-text-editor" id="ed">
<div class="tools" role="toolbar" aria-label="Text tools"><button type="button" data-tool="bold" aria-pressed="false">Bold</button><button type="button" data-tool="italic" aria-pressed="false" tabindex="-1">Italic</button><button type="button" data-tool="list" aria-pressed="false" tabindex="-1">List</button><button type="button" data-tool="link" aria-pressed="false" tabindex="-1">Link</button></div>
<div class="link-field" hidden><label for="ed-href">Address</label><input id="ed-href" type="url"><button type="button" data-link="apply">Add the link</button><button type="button" data-link="cancel">Cancel</button></div>
<div class="area" id="ed-area" contenteditable="true" role="textbox"><p>Notes for <strong>Pinned versions</strong></p></div>
<input type="hidden" name="notes" value="">
</div>`;

function page(): {
  window: HappyWindow;
  editor: HTMLElement;
  area: HTMLElement;
  calls: string[][];
} {
  const window = new HappyWindow();
  const calls: string[][] = [];
  (window.document as unknown as { execCommand: (...a: string[]) => boolean }).execCommand = (
    ...args: string[]
  ) => {
    calls.push(args.filter((a) => typeof a === 'string'));
    return true;
  };
  window.document.body.innerHTML = EDITOR;
  wireRichTexts(window as unknown as Window, window.document as unknown as Document);
  const editor = window.document.getElementById('ed') as unknown as HTMLElement;
  const area = window.document.getElementById('ed-area') as unknown as HTMLElement;
  return { window, editor, area, calls };
}

test('the hidden field holds the Markdown, and a change is told once', () => {
  const { window, editor, area } = page();
  const field = editor.querySelector('input[name="notes"]') as HTMLInputElement;
  expect(field.value).toBe('Notes for **Pinned versions**');
  const told: string[] = [];
  editor.addEventListener('feitio-rich-text-change', (event) =>
    told.push((event as CustomEvent<{ markdown: string }>).detail.markdown),
  );
  area.innerHTML = '<p>Notes</p><ul><li>a lock</li></ul>';
  area.dispatchEvent(new window.Event('input') as unknown as Event);
  area.dispatchEvent(new window.Event('input') as unknown as Event);
  expect(field.value).toBe('Notes\n\n- a lock');
  expect(told).toEqual(['Notes\n\n- a lock']);
  area.innerHTML = '<p><br></p>';
  area.dispatchEvent(new window.Event('input') as unknown as Event);
  expect(area.hasAttribute('data-empty')).toBe(true);
});

test('wiring twice changes nothing; an editor without an area is left alone', () => {
  const { window, editor, calls } = page();
  wireRichTexts(window as unknown as Window, editor);
  (editor.querySelector('[data-tool="bold"]') as HTMLElement).click();
  expect(calls.filter(([c]) => c === 'bold')).toHaveLength(1);
  const empty = window.document.createElement('div');
  empty.className = 'feitio-rich-text-editor';
  window.document.body.append(empty);
  wireRichTexts(window as unknown as Window, window.document as unknown as Document);
});

test('the tools run the browser’s commands; the shortcuts too', () => {
  const { window, editor, area, calls } = page();
  (editor.querySelector('[data-tool="italic"]') as HTMLElement).click();
  (editor.querySelector('[data-tool="list"]') as HTMLElement).click();
  area.focus();
  area.dispatchEvent(
    new window.KeyboardEvent('keydown', { key: 'b', ctrlKey: true }) as unknown as Event,
  );
  area.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'x' }) as unknown as Event);
  expect(calls.map(([c]) => c).filter((c) => c !== 'defaultParagraphSeparator')).toEqual([
    'italic',
    'insertUnorderedList',
    'bold',
  ]);
  expect(calls[0]).toEqual(['defaultParagraphSeparator', 'p']);
});

test('the arrows move through the tools, one Tab stop', () => {
  const { window, editor } = page();
  const buttons = [...editor.querySelectorAll<HTMLElement>('[data-tool]')];
  buttons[0]?.focus();
  const tools = editor.querySelector('.tools') as HTMLElement;
  tools.dispatchEvent(
    new window.KeyboardEvent('keydown', { key: 'ArrowLeft' }) as unknown as Event,
  );
  expect(window.document.activeElement?.textContent).toBe('Link');
  expect(buttons.map((b) => b.tabIndex)).toEqual([-1, -1, -1, 0]);
  tools.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'a' }) as unknown as Event);
  expect(window.document.activeElement?.textContent).toBe('Link');
});

test('the link field: an unsafe address is refused, Esc closes it, a safe one makes the link', () => {
  const { window, editor, area, calls } = page();
  const box = editor.querySelector('.link-field') as HTMLElement;
  const input = box.querySelector('input') as HTMLInputElement;
  area.dispatchEvent(
    new window.KeyboardEvent('keydown', { key: 'k', metaKey: true }) as unknown as Event,
  );
  expect(box.hidden).toBe(false);
  expect(window.document.activeElement?.id).toBe('ed-href');
  input.value = 'javascript:alert(1)';
  input.dispatchEvent(
    new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }) as unknown as Event,
  );
  expect(input.getAttribute('aria-invalid')).toBe('true');
  input.dispatchEvent(
    new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }) as unknown as Event,
  );
  expect(box.hidden).toBe(true);
  expect(input.hasAttribute('aria-invalid')).toBe(false);
  (editor.querySelector('[data-tool="link"]') as HTMLElement).click();
  input.value = 'https://x.dev/?a="1"';
  (box.querySelector('[data-link="apply"]') as HTMLElement).click();
  expect(box.hidden).toBe(true);
  expect(calls.at(-1)).toEqual([
    'insertHTML',
    '<a href="https://x.dev/?a=&quot;1&quot;">https://x.dev/?a=&quot;1&quot;</a>',
  ]);
  (editor.querySelector('[data-tool="link"]') as HTMLElement).click();
  (box.querySelector('[data-link="cancel"]') as HTMLElement).click();
  expect(box.hidden).toBe(true);
  input.dispatchEvent(
    new window.KeyboardEvent('keydown', { key: 'a', bubbles: true }) as unknown as Event,
  );
});

test('with words selected, the link goes on them; inside a link, the tool takes it off', () => {
  const { window, editor, area, calls } = page();
  const strong = area.querySelector('strong') as HTMLElement;
  const selection = window.getSelection();
  selection?.selectAllChildren(strong as never);
  (editor.querySelector('[data-tool="link"]') as HTMLElement).click();
  const input = editor.querySelector('.link-field input') as HTMLInputElement;
  input.value = '/plan';
  (editor.querySelector('[data-link="apply"]') as HTMLElement).click();
  expect(calls.at(-1)).toEqual(['createLink', '/plan']);
  area.innerHTML = '<p>See <a href="/plan">plan</a></p>';
  selection?.collapse(area.querySelector('a')?.firstChild as never, 1);
  window.document.dispatchEvent(new window.Event('selectionchange'));
  expect(editor.querySelector('[data-tool="link"]')?.getAttribute('aria-pressed')).toBe('true');
  (editor.querySelector('[data-tool="link"]') as HTMLElement).click();
  expect(calls.at(-1)).toEqual(['unlink']);
  selection?.collapse(window.document.body as never, 0);
  window.document.dispatchEvent(new window.Event('selectionchange'));
});

test('pasting keeps the forms it knows; plain text stays plain', () => {
  const { window, calls } = page();
  function paste(type: string, data: string): boolean {
    let prevented = false;
    pasteKnown(
      window as unknown as Window,
      {
        clipboardData: { getData: (t: string) => (t === type ? data : '') },
        preventDefault: () => {
          prevented = true;
        },
      } as unknown as ClipboardEvent,
    );
    return prevented;
  }
  expect(paste('text/html', '<b>Bold</b><img src="https://x.dev/p.png"><script>x()</script>')).toBe(
    true,
  );
  expect(calls.at(-1)).toEqual(['insertHTML', '<strong>Bold</strong>']);
  paste('text/html', '<p>One</p><ul><li>two</li></ul>');
  expect(calls.at(-1)).toEqual(['insertHTML', '<p>One</p><ul><li>two</li></ul>']);
  paste('text/plain', '**as typed**');
  expect(calls.at(-1)).toEqual(['insertText', '**as typed**']);
  const before = calls.length;
  paste('text/html', '<img src="x">');
  expect(calls.length).toBe(before);
  pasteKnown(window as unknown as Window, {} as ClipboardEvent);
});

test('a dropped file is refused', () => {
  const { window, area } = page();
  const drop = new window.Event('drop', { cancelable: true }) as unknown as DragEvent;
  Object.defineProperty(drop, 'dataTransfer', { value: { files: [{}] } });
  area.dispatchEvent(drop);
  expect(drop.defaultPrevented).toBe(true);
});
