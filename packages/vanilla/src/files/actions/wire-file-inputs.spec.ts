import { expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { wireFileInputs } from './wire-file-inputs.ts';

const HTML = `<div class="feitio-file-input" data-types="PNG or JPG" data-size="1 KB" data-max-size="1024" data-type-error="“{name}” was not added: use {types}." data-size-error="“{name}” is over {size}.">
  <div class="drop"><strong class="title">Drop a picture here</strong>
  <input type="file" id="f" accept=".png,.jpg" multiple><label for="f">Choose</label></div>
  <div class="refused" aria-live="assertive"></div>
  <span class="model" hidden><span class="feitio-error-message"><svg></svg></span></span>
</div>`;

function page() {
  const window = new Window();
  window.document.body.innerHTML = HTML;
  wireFileInputs(window as unknown as globalThis.Window, window.document as unknown as Document);
  const $ = (s: string) => window.document.querySelector(s) as unknown as HTMLElement;
  const file = (name: string, type: string, size = 10) =>
    new window.File(['x'.repeat(size)], name, { type }) as unknown as File;
  return { window, $, file };
}

function dragEvent(window: { Event: typeof Event }, type: string, files: File[] = []): Event {
  const event = new window.Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: { files } });
  return event as unknown as Event;
}

test('dragging over the area marks it, and leaving it unmarks it', () => {
  const { window, $ } = page();
  const drop = $('.drop');
  const over = dragEvent(window as unknown as { Event: typeof Event }, 'dragover');
  drop.dispatchEvent(over);
  expect($('.feitio-file-input').dataset.over).toBe('');
  expect(over.defaultPrevented).toBe(true);
  drop.dispatchEvent(dragEvent(window as unknown as { Event: typeof Event }, 'dragleave'));
  expect($('.feitio-file-input').dataset.over).toBeUndefined();
});

test('two files dropped, one refused: the good one goes on, the other says its name and why', () => {
  const { window, $, file } = page();
  const input = $('input') as HTMLInputElement;
  const told: { files: File[]; refused: string[] }[] = [];
  const changes: Event[] = [];
  input.addEventListener('feitio-files', (e) => told.push((e as CustomEvent).detail));
  input.addEventListener('change', (e) => changes.push(e));
  $('.drop').dispatchEvent(
    dragEvent(window as unknown as { Event: typeof Event }, 'drop', [
      file('art.png', 'image/png'),
      file('banner.gif', 'image/gif'),
    ]),
  );
  expect($('.feitio-file-input').dataset.over).toBeUndefined();
  expect([...(input.files ?? [])].map((f) => f.name)).toEqual(['art.png']);
  expect(told[0]?.files.map((f) => f.name)).toEqual(['art.png']);
  expect(told).toHaveLength(1);
  expect(changes).toHaveLength(1);
  const messages = [...$('.refused').querySelectorAll('.feitio-error-message')];
  expect(messages.map((m) => m.textContent)).toEqual([
    '“banner.gif” was not added: use PNG or JPG.',
  ]);
  expect(messages[0]?.querySelector('svg')).not.toBeNull();
});

test('a chosen file over the size is refused; the next choice clears the old words', () => {
  const { window, $, file } = page();
  const input = $('input') as HTMLInputElement;
  const transfer = new window.DataTransfer();
  transfer.items.add(file('big.png', 'image/png', 2048) as never);
  input.files = transfer.files as unknown as FileList;
  input.dispatchEvent(new window.Event('change', { bubbles: true }) as unknown as Event);
  expect($('.refused').textContent).toBe('“big.png” is over 1 KB.');
  expect(input.files?.length).toBe(0);
  const next = new window.DataTransfer();
  next.items.add(file('small.png', 'image/png') as never);
  input.files = next.files as unknown as FileList;
  input.dispatchEvent(new window.Event('change', { bubbles: true }) as unknown as Event);
  expect($('.refused').textContent).toBe('');
  expect(input.files?.length).toBe(1);
});

test('a disabled FileInput takes nothing dropped', () => {
  const { window, $, file } = page();
  const input = $('input') as HTMLInputElement;
  input.disabled = true;
  const drop = dragEvent(window as unknown as { Event: typeof Event }, 'drop', [
    file('a.png', 'image/png'),
  ]);
  $('.drop').dispatchEvent(drop);
  expect(drop.defaultPrevented).toBe(false);
  expect(input.files?.length ?? 0).toBe(0);
});
