import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import type { ToastHost } from '../data/toast.ts';
import { closeToast } from './close-toast.ts';
import { showToast } from './show-toast.ts';
import { wireToasts } from './wire-toasts.ts';

function toast(id: string, status: string, ms: number, hidden = true): string {
  return `<div class="feitio-toast" id="${id}" data-status="${status}"${ms ? ` data-timeout="${ms}"` : ''}${hidden ? ' hidden' : ''}><strong>${id}</strong><button type="button" class="close">x</button></div>`;
}

function page(markup: string): { host: ToastHost; window: Window } {
  const happy = new HappyWindow();
  happy.document.body.innerHTML = markup;
  const window = happy as unknown as Window;
  const host: ToastHost = {
    window,
    clocks: new WeakMap(),
    arrivals: new WeakMap(),
    last: { value: 0 },
  };
  return { host, window };
}

function byId(window: Window, id: string): HTMLElement {
  return window.document.getElementById(id) as HTMLElement;
}

test('a toast arrives as placed paper and goes by itself after its time', async () => {
  const { host, window } = page(`<div class="feitio-toasts">${toast('a', 'ok', 120)}</div>`);
  const a = byId(window, 'a');
  showToast(host, a);
  expect(a.hidden).toBe(false);
  expect(a.classList.contains('feitio-place')).toBe(true);
  await Bun.sleep(900);
  expect(a.hidden).toBe(true);
});

test('a warning goes by itself too; an error stays', async () => {
  const { host, window } = page(toast('w', 'warn', 100) + toast('e', 'error', 100));
  showToast(host, byId(window, 'w'));
  showToast(host, byId(window, 'e'));
  await Bun.sleep(900);
  expect(byId(window, 'w').hidden).toBe(true);
  expect(byId(window, 'e').hidden).toBe(false);
});

test('the newest goes on top, and a fourth in sight pushes the oldest out', async () => {
  const ids = ['a', 'b', 'c', 'd'];
  const { host, window } = page(
    `<div class="feitio-toasts">${ids.map((id) => toast(id, 'info', 0)).join('')}</div>`,
  );
  for (const id of ids) showToast(host, byId(window, id));
  expect(Number(byId(window, 'd').style.getPropertyValue('order'))).toBeLessThan(
    Number(byId(window, 'c').style.getPropertyValue('order')),
  );
  await Bun.sleep(700);
  expect(byId(window, 'a').hidden).toBe(true);
  expect(['b', 'c', 'd'].map((id) => byId(window, id).hidden)).toEqual([false, false, false]);
});

test('closing says so with feitio-toast-close, once', async () => {
  const { host, window } = page(toast('a', 'info', 0, false));
  const a = byId(window, 'a');
  let closed = 0;
  window.document.addEventListener('feitio-toast-close', () => {
    closed += 1;
  });
  wireToasts(host, window.document);
  (a.querySelector('.close') as HTMLElement).click();
  closeToast(host, a);
  await Bun.sleep(700);
  expect(a.hidden).toBe(true);
  expect(closed).toBe(1);
});

test('a toast already in sight in a stack arrives when wired; outside one it only counts', async () => {
  const { host, window } = page(
    `<div class="feitio-toasts">${toast('in', 'ok', 100, false)}</div>${toast('out', 'ok', 100, false)}`,
  );
  wireToasts(host, window.document);
  wireToasts(host, byId(window, 'in'));
  expect(host.arrivals.has(byId(window, 'in'))).toBe(true);
  expect(host.arrivals.has(byId(window, 'out'))).toBe(false);
  await Bun.sleep(900);
  expect(byId(window, 'in').hidden).toBe(true);
  expect(byId(window, 'out').hidden).toBe(true);
});

test('showing a toast that is leaving brings it back', () => {
  const { host, window } = page(toast('a', 'info', 0, false));
  const a = byId(window, 'a');
  closeToast(host, a);
  expect(a.classList.contains('leaving')).toBe(true);
  showToast(host, a);
  expect(a.classList.contains('leaving')).toBe(false);
});
