import { expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { wireCopy } from './wire-copy.ts';

const BUTTON =
  '<code id="link">maid.bymaid.com/p/42</code><button type="button" class="feitio-button" data-copy-from="link"><span class="idle">Copy the link</span><span class="done" hidden>Copied</span></button><span data-copy-status></span>';

function page(html: string, clipboard: (text: string) => Promise<void>) {
  const window = new Window();
  window.document.body.innerHTML = html;
  Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: clipboard } });
  wireCopy(window as unknown as globalThis.Window, window.document as unknown as Document);
  const document = window.document as unknown as Document;
  return {
    window,
    document,
    button: document.querySelector('button') as HTMLButtonElement,
    done: document.querySelector('.done') as HTMLElement,
    idle: document.querySelector('.idle') as HTMLElement,
    status: document.querySelector('[data-copy-status]') as HTMLElement,
  };
}

test('it copies the text it names, says "Copied" (heard too) for two seconds, then is back', async () => {
  const copied: string[] = [];
  const { button, done, idle, status } = page(BUTTON, async (text) => {
    copied.push(text);
  });
  button.click();
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(copied).toEqual(['maid.bymaid.com/p/42']);
  expect(done.hidden).toBe(false);
  expect(idle.hidden).toBe(true);
  expect(status.textContent).toBe('Copied');
  expect(button.dataset.done).toBe('');
  await new Promise((resolve) => setTimeout(resolve, 2050));
  expect(done.hidden).toBe(true);
  expect(idle.hidden).toBe(false);
  expect(status.textContent).toBe('');
  expect(button.dataset.done).toBeUndefined();
});

test('a value of its own, or a field’s value, is what it copies', async () => {
  const copied: string[] = [];
  const own = page(
    '<button type="button" class="feitio-button" data-copy="abc"><span class="idle">Copy</span></button>',
    async (text) => {
      copied.push(text);
    },
  );
  own.button.click();
  const field = page(
    '<input id="f" value="from a field"><button type="button" class="feitio-button" data-copy-from="f">Copy</button>',
    async (text) => {
      copied.push(text);
    },
  );
  field.button.click();
  const off = page(
    '<button type="button" class="feitio-button" data-copy="no" disabled>Copy</button>',
    async (text) => {
      copied.push(text);
    },
  );
  off.button.click();
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(copied).toEqual(['abc', 'from a field']);
});

test('when the browser refuses the clipboard, it selects the text instead', async () => {
  const refused = async () => {
    throw new Error('denied');
  };
  const { window, button, done } = page(BUTTON, refused);
  button.click();
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(done.hidden).toBe(true);
  expect(window.getSelection()?.toString()).toBe('maid.bymaid.com/p/42');
  const field = page(
    '<textarea id="f">a field</textarea><button type="button" class="feitio-button" data-copy-from="f">Copy</button>',
    refused,
  );
  field.button.click();
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(field.document.activeElement?.id).toBe('f');
  // Nothing named to select: nothing happens.
  const lone = page(
    '<button type="button" class="feitio-button" data-copy="x">Copy</button>',
    refused,
  );
  lone.button.click();
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(lone.window.getSelection()?.toString()).toBe('');
});
