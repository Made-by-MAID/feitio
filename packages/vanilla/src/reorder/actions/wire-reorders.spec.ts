import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import { reorders } from '../index.ts';

const WORDS = `data-grabbed="{item} grabbed, {n} of {total}." data-moved="{item}, {n} of {total}" data-dropped="{item} dropped, {n} of {total}." data-cancelled="Undone: {item}, {n} of {total}." data-hide="Hide" data-show="Show"`;

function row(id: string, text: string, checked: boolean): string {
  return `<li data-id="${id}"><button type="button" class="handle">Move ${text}</button><label><input type="checkbox" value="${id}"${checked ? ' checked' : ''}>${text}</label></li>`;
}

function tile(id: string, text: string, hidden = false): string {
  return `<li data-id="${id}"${hidden ? ' data-hidden' : ''}><button type="button" class="handle">Move ${text}</button><span class="name">${text}</span><button type="button" class="toggle"><span class="word">${hidden ? 'Show' : 'Hide'}</span></button></li>`;
}

const checklist = `<div class="feitio-reorder" ${WORDS}><ul>${row('post', 'Post', true)}${row('stage', 'Stage', true)}${row('words', 'Words', false)}</ul><p role="status"></p></div><button id="away">Away</button>`;
const tiles = `<div class="feitio-reorder" data-layout="tiles" ${WORDS}><ul>${tile('stage', 'Stage')}${tile('month', 'Month')}${tile('source', 'Source', true)}</ul><p role="status"></p></div>`;

function page(markup: string): { window: HappyWindow; doc: Document } {
  const window = new HappyWindow();
  window.document.body.innerHTML = markup;
  reorders(window as unknown as Window);
  return { window, doc: window.document as unknown as Document };
}

function handle(doc: Document, id: string): HTMLElement {
  return doc.querySelector(`li[data-id="${id}"] .handle`) as HTMLElement;
}

function key(window: HappyWindow, target: HTMLElement, name: string): void {
  target.dispatchEvent(
    new window.KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
    }) as unknown as Event,
  );
}

function order(doc: Document): string[] {
  return [...doc.querySelectorAll<HTMLElement>('li[data-id]')].map((li) => li.dataset.id ?? '');
}

function said(doc: Document): string {
  return doc.querySelector('[role="status"]')?.textContent ?? '';
}

test('the handle picks the row up; the arrows move it and say where it is', () => {
  const { window, doc } = page(checklist);
  const changes: { order: string[]; shown: string[] }[] = [];
  doc.addEventListener('feitio-reorder-change', (e) => changes.push((e as CustomEvent).detail));
  const words = handle(doc, 'words');
  words.focus();
  words.click();
  expect(said(doc)).toBe('Words grabbed, 3 of 3.');
  expect(words.closest('li')?.hasAttribute('data-held')).toBe(true);
  key(window, words, 'ArrowUp');
  expect(order(doc)).toEqual(['post', 'words', 'stage']);
  expect(said(doc)).toBe('Words, 2 of 3');
  expect(doc.activeElement === words).toBe(true);
  key(window, words, 'Home');
  expect(order(doc)).toEqual(['words', 'post', 'stage']);
  key(window, words, 'ArrowUp');
  expect(said(doc)).toBe('Words, 1 of 3');
  key(window, words, 'End');
  expect(order(doc)).toEqual(['post', 'stage', 'words']);
  key(window, words, 'ArrowLeft');
  expect(order(doc)).toEqual(['post', 'stage', 'words']);
  words.click();
  expect(said(doc)).toBe('Words dropped, 3 of 3.');
  expect(words.closest('li')?.hasAttribute('data-held')).toBe(false);
  expect(changes.at(-1)).toEqual({ order: ['post', 'stage', 'words'], shown: ['post', 'stage'] });
});

test('Esc takes the row back where it was', () => {
  const { window, doc } = page(checklist);
  const post = handle(doc, 'post');
  post.click();
  key(window, post, 'ArrowDown');
  key(window, post, 'ArrowDown');
  key(window, post, 'Escape');
  expect(order(doc)).toEqual(['post', 'stage', 'words']);
  expect(said(doc)).toBe('Undone: Post, 1 of 3.');
  key(window, post, 'ArrowDown');
  expect(order(doc)).toEqual(['post', 'stage', 'words']);
});

test('leaving puts it down; picking another puts the first one down', () => {
  const { window, doc } = page(checklist);
  const post = handle(doc, 'post');
  post.click();
  post.dispatchEvent(
    new window.FocusEvent('focusout', {
      bubbles: true,
      relatedTarget: window.document.getElementById('away'),
    }) as unknown as Event,
  );
  expect(said(doc)).toBe('Post dropped, 1 of 3.');
  post.click();
  handle(doc, 'stage').click();
  expect(doc.querySelectorAll('[data-held]').length).toBe(1);
  expect(said(doc)).toBe('Stage grabbed, 2 of 3.');
});

test('a checkbox says what shows', () => {
  const { doc } = page(checklist);
  const changes: { shown: string[] }[] = [];
  doc.addEventListener('feitio-reorder-change', (e) => changes.push((e as CustomEvent).detail));
  (doc.querySelector('input[value="words"]') as HTMLElement).click();
  expect(changes[0]?.shown).toEqual(['post', 'stage', 'words']);
});

test('a framework that cancels the move moves the row itself; the focus stays', () => {
  const { window, doc } = page(checklist);
  const moves: { id: string; from: number; to: number; order: string[] }[] = [];
  doc.addEventListener('feitio-reorder-move', (e) => {
    e.preventDefault();
    const { detail } = e as CustomEvent;
    moves.push(detail);
    const li = doc.querySelector(`li[data-id="${detail.id}"]`) as HTMLElement;
    li.parentElement?.append(li);
  });
  const post = handle(doc, 'post');
  post.focus();
  post.click();
  key(window, post, 'End');
  expect(moves).toEqual([{ id: 'post', from: 0, to: 2, order: ['stage', 'words', 'post'] }]);
  expect(order(doc)).toEqual(['stage', 'words', 'post']);
  expect(doc.activeElement === post).toBe(true);
  expect(post.closest('li')?.hasAttribute('data-held')).toBe(true);
});

test('tiles move with every arrow, and a tile hides and comes back, dashed meanwhile', () => {
  const { window, doc } = page(tiles);
  const changes: { shown: string[] }[] = [];
  doc.addEventListener('feitio-reorder-change', (e) => changes.push((e as CustomEvent).detail));
  const month = handle(doc, 'month');
  month.click();
  key(window, month, 'ArrowLeft');
  expect(order(doc)).toEqual(['month', 'stage', 'source']);
  key(window, month, 'ArrowRight');
  expect(order(doc)).toEqual(['stage', 'month', 'source']);
  const toggle = doc.querySelector('li[data-id="stage"] .toggle') as HTMLElement;
  toggle.click();
  expect(toggle.closest('li')?.hasAttribute('data-hidden')).toBe(true);
  expect(toggle.textContent).toBe('Show');
  expect(changes.at(-1)?.shown).toEqual(['month']);
  toggle.click();
  expect(toggle.textContent).toBe('Hide');
});

test('a framework may cancel hiding a tile and render it itself', () => {
  const { doc } = page(tiles);
  doc.addEventListener('feitio-reorder-toggle', (e) => e.preventDefault());
  (doc.querySelector('li[data-id="source"] .toggle') as HTMLElement).click();
  expect(doc.querySelector('li[data-id="source"]')?.hasAttribute('data-hidden')).toBe(true);
});

test('wired once, and one list can be wired alone', () => {
  const window = new HappyWindow();
  window.document.body.innerHTML = checklist;
  const root = window.document.querySelector('.feitio-reorder') as unknown as HTMLElement;
  reorders(window as unknown as Window, root);
  reorders(window as unknown as Window);
  const post = root.querySelector('.handle') as HTMLElement;
  post.click();
  expect(root.querySelector('[role="status"]')?.textContent).toBe('Post grabbed, 1 of 3.');
});
