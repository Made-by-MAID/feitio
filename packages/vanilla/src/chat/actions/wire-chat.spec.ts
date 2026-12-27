import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import type { ChatSendDetail } from './wire-composers.ts';
import { wireComposers } from './wire-composers.ts';
import type { ProposalDecideDetail } from './wire-proposals.ts';
import { wireProposals } from './wire-proposals.ts';
import type { ChatRetryDetail } from './wire-threads.ts';
import { wireThreads } from './wire-threads.ts';

const COMPOSER = `<form class="feitio-chat-composer" id="talk" data-sending-label="Sending…">
<label for="talk-text">Message</label><textarea id="talk-text"></textarea>
<div class="row"><span class="hint">Enter sends</span><button type="submit" class="feitio-button" disabled>Send</button></div></form>`;

function page(html: string): { window: HappyWindow; dom: Window } {
  const window = new HappyWindow({ url: 'https://feitio.test/' });
  window.document.body.innerHTML = html;
  return { window, dom: window as unknown as Window };
}

function type(window: HappyWindow, text: string): HTMLTextAreaElement {
  const field = window.document.querySelector('textarea') as unknown as HTMLTextAreaElement;
  field.value = text;
  field.dispatchEvent(new window.Event('input') as never);
  return field;
}

function enter(window: HappyWindow, shiftKey = false): void {
  window.document
    .querySelector('textarea')
    ?.dispatchEvent(
      new window.KeyboardEvent('keydown', { key: 'Enter', shiftKey, cancelable: true }),
    );
}

test('Send is disabled with nothing to send and the orange action with words', () => {
  const { window, dom } = page(COMPOSER);
  wireComposers(dom, dom.document);
  const send = window.document.querySelector('button') as unknown as HTMLButtonElement;
  expect(send.disabled).toBe(true);
  expect(send.dataset.variant).toBeUndefined();
  type(window, 'Make the art warmer');
  expect(send.disabled).toBe(false);
  expect(send.dataset.variant).toBe('primary');
  type(window, '  \n ');
  expect(send.disabled).toBe(true);
});

test('Enter sends, keeping the text until done(); Shift+Enter does not send', () => {
  const { window, dom } = page(COMPOSER);
  wireComposers(dom, dom.document);
  const sent: ChatSendDetail[] = [];
  window.document.addEventListener('feitio-chat-send', (event) =>
    sent.push((event as unknown as CustomEvent<ChatSendDetail>).detail),
  );
  const field = type(window, 'Put the Mac mini on a desk');
  enter(window, true);
  expect(sent).toHaveLength(0);
  enter(window);
  expect(sent.map((s) => s.text)).toEqual(['Put the Mac mini on a desk']);
  const form = window.document.querySelector('form') as unknown as HTMLFormElement;
  expect(form.dataset.state).toBe('sending');
  expect(field.readOnly).toBe(true);
  expect(form.querySelector('.hint')?.textContent).toBe('Sending…');
  expect(form.querySelector('button')?.getAttribute('aria-busy')).toBe('true');
  enter(window);
  expect(sent).toHaveLength(1);
  sent[0]?.done();
  sent[0]?.fail();
  expect(field.value).toBe('');
  expect(form.dataset.state).toBeUndefined();
  expect(form.querySelector('.hint')?.textContent).toBe('Enter sends');
  enter(window);
  expect(sent).toHaveLength(1);
});

test('a failed send keeps the text; the form’s own submit sends too', () => {
  const { window, dom } = page(COMPOSER);
  wireComposers(dom, dom.document);
  const sent: ChatSendDetail[] = [];
  window.document.addEventListener('feitio-chat-send', (event) =>
    sent.push((event as unknown as CustomEvent<ChatSendDetail>).detail),
  );
  const field = type(window, 'And keep it under 250 words.');
  window.document
    .querySelector('form')
    ?.dispatchEvent(new window.Event('submit', { cancelable: true }));
  sent[0]?.fail();
  sent[0]?.done();
  expect(field.value).toBe('And keep it under 250 words.');
  expect(field.readOnly).toBe(false);
});

test('an unsent text survives a reload, and is forgotten once sent', () => {
  const first = page(COMPOSER);
  wireComposers(first.dom, first.dom.document);
  type(first.window, 'Half a thought');
  expect(first.window.localStorage.getItem('feitio-chat-draft:talk')).toBe('Half a thought');
  const second = page(COMPOSER);
  second.window.localStorage.setItem('feitio-chat-draft:talk', 'Half a thought');
  wireComposers(second.dom, second.dom.document);
  const field = second.window.document.querySelector('textarea') as unknown as HTMLTextAreaElement;
  expect(field.value).toBe('Half a thought');
  expect(second.window.document.querySelector('button')?.disabled).toBe(false);
  let detail: ChatSendDetail | undefined;
  second.window.document.addEventListener('feitio-chat-send', (event) => {
    detail = (event as unknown as CustomEvent<ChatSendDetail>).detail;
  });
  enter(second.window);
  detail?.done();
  expect(second.window.localStorage.getItem('feitio-chat-draft:talk')).toBeNull();
  wireComposers(second.dom, second.dom.document.querySelector('form') as unknown as HTMLElement);
});

test('storage that refuses only means the draft is not kept', () => {
  const { window, dom } = page(COMPOSER);
  Object.defineProperty(window, 'localStorage', {
    get() {
      throw new Error('blocked');
    },
  });
  wireComposers(dom, dom.document);
  expect(type(window, 'still here').value).toBe('still here');
  const broken = page(COMPOSER);
  Object.defineProperty(broken.window, 'localStorage', {
    value: {
      getItem() {
        throw new Error('blocked');
      },
      setItem() {
        throw new Error('full');
      },
      removeItem() {},
    },
  });
  wireComposers(broken.dom, broken.dom.document);
  expect(type(broken.window, 'kept in the field').value).toBe('kept in the field');
});

const THREAD = `<div class="feitio-chat-thread" id="t"><div class="log" role="log" tabindex="0"><ol class="messages">
<li class="message" data-from="me" id="t-m1"><span class="who">You</span><p class="text">Hi</p></li>
<li class="message" data-from="me" data-status="failed" id="t-m2"><span class="who">You</span><p class="text">Again</p><button type="button" data-retry="m2">Send again</button></li>
</ol><span class="end" id="t-end"></span></div><a class="new" href="#t-end" hidden>New messages</a></div>`;

function scrolled(log: HTMLElement, top: number, height: number): void {
  Object.defineProperty(log, 'scrollHeight', { configurable: true, value: height });
  Object.defineProperty(log, 'clientHeight', { configurable: true, value: 300 });
  log.scrollTop = top;
}

test('reading above, a new message shows "New messages"; the link takes you down and goes', async () => {
  const { window, dom } = page(THREAD);
  const log = window.document.querySelector('.log') as unknown as HTMLElement;
  const ends: number[] = [];
  log.scrollTo = ((options: ScrollToOptions) => {
    ends.push(options.top ?? 0);
  }) as never;
  wireThreads(dom, dom.document);
  wireThreads(dom, window.document.querySelector('.feitio-chat-thread') as never);
  expect(ends).toHaveLength(1);
  const link = window.document.querySelector('.new') as unknown as HTMLElement;
  scrolled(log, 0, 1000);
  log.dispatchEvent(new window.Event('scroll') as never);
  const item = window.document.createElement('li');
  item.className = 'message';
  item.textContent = 'MAID: done';
  window.document.querySelector('.messages')?.append(item);
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(link.hidden).toBe(false);
  expect(ends).toHaveLength(1);
  link.click();
  expect(link.hidden).toBe(true);
  expect(ends.at(-1)).toBe(1000);
  link.hidden = false;
  scrolled(log, 700, 1000);
  log.dispatchEvent(new window.Event('scroll') as never);
  expect(link.hidden).toBe(true);
  window.document.querySelector('.messages')?.append(window.document.createElement('li'));
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(link.hidden).toBe(true);
  expect(ends).toHaveLength(3);
});

test('Send again tells the page which message to send', () => {
  const { window, dom } = page(THREAD);
  log(window);
  wireThreads(dom, dom.document);
  const asked: string[] = [];
  window.document.addEventListener('feitio-chat-retry', (event) =>
    asked.push((event as unknown as CustomEvent<ChatRetryDetail>).detail.id),
  );
  (window.document.querySelector('[data-retry]') as unknown as HTMLElement).click();
  (window.document.querySelector('.who') as unknown as HTMLElement).click();
  expect(asked).toEqual(['m2']);
});

function log(window: HappyWindow): void {
  const box = window.document.querySelector('.log') as unknown as HTMLElement;
  box.scrollTo = (() => {}) as never;
}

const CARD = `<article class="feitio-proposal" id="p1"><div class="actions"><button type="button" data-decide="accept">Accept</button><button type="button" data-decide="refuse">Refuse</button></div></article>
<article class="feitio-proposal" id="p2"><div class="actions"><button type="button" data-decide="refuse">Refuse</button></div><form class="reason" hidden><input id="p2-reason"><button type="submit">Refuse</button></form></article>`;

test('Accept and Refuse decide at once; a card that asks why opens its field first', () => {
  const { window, dom } = page(CARD);
  wireProposals(dom, dom.document);
  wireProposals(dom, dom.document);
  wireProposals(dom, window.document.querySelector('#p2') as never);
  const decided: Omit<ProposalDecideDetail, 'element'>[] = [];
  window.document.addEventListener('feitio-proposal-decide', (event) => {
    const { element: _, ...detail } = (event as unknown as CustomEvent<ProposalDecideDetail>)
      .detail;
    decided.push(detail);
  });
  const [accept, refuse, ask] = [
    ...window.document.querySelectorAll('[data-decide]'),
  ] as never as HTMLElement[];
  accept?.click();
  refuse?.click();
  ask?.click();
  const form = window.document.querySelector('.reason') as unknown as HTMLFormElement;
  expect(form.hidden).toBe(false);
  expect(window.document.activeElement?.id).toBe('p2-reason');
  form
    .querySelector('input')
    ?.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }) as never);
  expect(form.hidden).toBe(true);
  form
    .querySelector('input')
    ?.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'a', bubbles: true }) as never);
  ask?.click();
  (form.querySelector('input') as HTMLInputElement).value = ' It loses the sandbox. ';
  form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }) as never);
  window.document.body.dispatchEvent(new window.Event('submit', { bubbles: true }));
  window.document.body.click();
  expect(decided).toEqual([
    { id: 'p1', decision: 'accepted' },
    { id: 'p1', decision: 'refused' },
    { id: 'p2', decision: 'refused', reason: 'It loses the sandbox.' },
  ]);
});
