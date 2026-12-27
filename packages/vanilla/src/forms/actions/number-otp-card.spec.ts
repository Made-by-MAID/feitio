import { expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { wireForms } from './wire-forms.ts';

function page(html: string): Document {
  const window = new Window();
  window.document.body.innerHTML = html;
  wireForms(window as unknown as globalThis.Window, window.document as unknown as Document);
  return window.document as unknown as Document;
}

function fire(element: Element, type: string): void {
  const view = element.ownerDocument.defaultView as unknown as typeof globalThis;
  element.dispatchEvent(new view.Event(type, { bubbles: true }));
}

const money =
  '<span class="feitio-number"><span class="unit" id="m-prefix">R$</span><input class="feitio-input" id="m" data-decimals="2" data-min="0"><input type="hidden" name="m"></span>';

test('a NumberInput writes the number back the Brazilian way and keeps it plain', () => {
  const document = page(money);
  const input = document.querySelector('#m') as HTMLInputElement;
  const hidden = document.querySelector('input[type="hidden"]') as HTMLInputElement;
  const values: (number | null)[] = [];
  document
    .querySelector('.feitio-number')
    ?.addEventListener('feitio-change', (event) =>
      values.push((event as CustomEvent<{ value: number | null }>).detail.value),
    );
  input.value = '1250,5';
  fire(input, 'change');
  expect(input.value).toBe('1.250,50');
  expect(hidden.value).toBe('1250.50');
  expect(input.hasAttribute('aria-invalid')).toBe(false);
  // The same number again says nothing new.
  fire(input, 'change');
  input.value = 'three';
  fire(input, 'change');
  expect(input.value).toBe('three');
  expect(input.getAttribute('aria-invalid')).toBe('true');
  expect(hidden.value).toBe('');
  input.value = '-3';
  fire(input, 'change');
  expect(input.getAttribute('aria-invalid')).toBe('true');
  input.value = '';
  fire(input, 'change');
  expect(input.hasAttribute('aria-invalid')).toBe(false);
  expect(values).toEqual([1250.5, null]);
});

test('a whole-number field takes no decimals and keeps its limits; the page’s own error stays', () => {
  const document = page(
    '<span class="feitio-number"><input class="feitio-input" id="n" data-min="1" data-max="5" data-invalid aria-invalid="true"></span>',
  );
  const input = document.querySelector('#n') as HTMLInputElement;
  input.value = '3';
  fire(input, 'change');
  expect(input.value).toBe('3');
  expect(input.getAttribute('aria-invalid')).toBe('true');
  input.value = '2,5';
  fire(input, 'change');
  expect(input.value).toBe('2,5');
  // An input outside a NumberInput is left alone.
  const lone = page('<input class="feitio-input" id="x">');
  const x = lone.querySelector('#x') as HTMLInputElement;
  x.value = '1250,5';
  fire(x, 'change');
  expect(x.value).toBe('1250,5');
});

const otp = (attrs = '') =>
  `<form><span class="feitio-otp" data-length="6" ${attrs}><input id="o" inputmode="numeric"><span class="boxes">${'<span class="box"></span>'.repeat(6)}</span></span></form>`;

test('an OtpField shows its code in its boxes, the next box ringed, and says when it is whole', () => {
  const document = page(otp());
  const input = document.querySelector('#o') as HTMLInputElement;
  const boxes = [...document.querySelectorAll<HTMLElement>('.box')];
  const codes: string[] = [];
  document
    .querySelector('.feitio-otp')
    ?.addEventListener('feitio-otp-complete', (event) =>
      codes.push((event as CustomEvent<{ code: string }>).detail.code),
    );
  input.value = '48a1';
  fire(input, 'input');
  expect(input.value).toBe('481');
  expect(boxes.map((b) => b.textContent)).toEqual(['4', '8', '1', '', '', '']);
  expect(boxes[3]?.dataset.active).toBe('');
  expect(boxes[0]?.dataset.active).toBeUndefined();
  fire(input, 'focusin');
  expect(codes).toEqual([]);
  // Pasting a whole code fills every box; the last box keeps the ring.
  input.value = '481 902 77';
  fire(input, 'input');
  expect(boxes.map((b) => b.textContent).join('')).toBe('481902');
  expect(boxes[5]?.dataset.active).toBe('');
  expect(codes).toEqual(['481902']);
});

test('with auto submit, a whole code sends its form; letters only where the field takes them', () => {
  const document = page(otp('data-auto-submit'));
  const form = document.querySelector('form') as HTMLFormElement;
  let sent = 0;
  form.requestSubmit = () => {
    sent += 1;
  };
  const input = document.querySelector('#o') as HTMLInputElement;
  input.value = '123456';
  fire(input, 'input');
  expect(sent).toBe(1);
  const letters = page(
    '<span class="feitio-otp" data-length="4"><input id="t" inputmode="text"><span class="boxes"><span class="box"></span></span></span>',
  );
  const t = letters.querySelector('#t') as HTMLInputElement;
  t.value = 'ab-1';
  fire(t, 'input');
  expect(t.value).toBe('AB1');
});

test('the button of a row of cards picks its card', () => {
  const document = page(
    '<div class="feitio-choice-card"><label class="head"><input type="radio" name="t" value="b"></label><div class="follow"><div class="preview"><button type="button" data-pick>Pick</button></div></div></div><div class="feitio-choice-card"><label class="head"><input type="radio" name="t" value="c" disabled></label><button type="button" data-pick>Pick</button></div>',
  );
  const [first, second] = [...document.querySelectorAll<HTMLInputElement>('input')];
  const [pickFirst, pickSecond] = [...document.querySelectorAll<HTMLButtonElement>('[data-pick]')];
  let changes = 0;
  document.addEventListener('change', () => {
    changes += 1;
  });
  pickSecond?.click();
  expect(second?.checked).toBe(false);
  pickFirst?.click();
  expect(first?.checked).toBe(true);
  expect(changes).toBe(1);
  expect(document.activeElement).toBe(first as Element);
});
