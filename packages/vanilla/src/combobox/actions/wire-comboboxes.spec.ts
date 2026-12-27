import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import { comboboxes } from '../index.ts';

const WORDS = `data-max="2" data-nothing="Nothing called “{query}”." data-more="{n} more" data-busy="Searching…"`;

function option(id: string, i: number, value: string, chosen = false): string {
  return `<div role="option" tabindex="-1" id="${id}-${i}" data-value="${value}"${chosen ? ' data-chosen' : ''}>${value}</div>`;
}

function single(look = '', value = ''): string {
  const all = ['Hacker News', 'Hacker News · Show HN', 'The Hacker Bulletin', 'Lobsters'];
  const options = [...(look ? ['All'] : []), ...all];
  const chosen = value || (look ? 'All' : '');
  return `<form><div class="feitio-combobox" ${look ? 'data-look="filter"' : ''} ${WORDS}><span class="box"><input id="c" type="text" role="combobox" aria-expanded="false" aria-controls="c-list" value="${chosen}"></span><div class="pop" hidden><div class="options" role="listbox" id="c-list">${options.map((o, i) => option('c', i, o, o === chosen)).join('')}</div><p class="note" role="status"></p></div><input type="hidden" name="source" value="${chosen}"></div></form>`;
}

function multi(picked: string[] = [], limit = ''): string {
  const options = ['#tdd', '#testing', '#tech', '#homelab'];
  const picks = picked
    .map(
      (p) =>
        `<li data-value="${p}"><span>${p}</span><button type="button" aria-label="Remove ${p}"></button><input type="hidden" name="tags" value="${p}"></li>`,
    )
    .join('');
  return `<div class="feitio-combobox" data-multiple="" ${limit ? `data-limit="${limit}"` : ''} data-max="8" data-nothing="None" data-more="{n} more" data-remove="Remove {item}" data-full="{n} of {max}" data-name="tags"><span class="box"><ul class="picks">${picks}</ul><input id="m" type="text" role="combobox" aria-expanded="false" aria-controls="m-list" value="" placeholder="Type…"></span><span class="model" hidden><svg class="feitio-icon"></svg></span><div class="pop" hidden><div class="options" role="listbox" id="m-list">${options.map((o, i) => option('m', i, o, picked.includes(o))).join('')}</div><p class="note" role="status"></p></div><span class="limit"></span></div>`;
}

function page(markup: string): { window: HappyWindow; doc: Document; input: HTMLInputElement } {
  const window = new HappyWindow();
  window.document.body.innerHTML = markup;
  comboboxes(window as unknown as Window);
  const doc = window.document as unknown as Document;
  return { window, doc, input: doc.querySelector('input[role="combobox"]') as HTMLInputElement };
}

function type(window: HappyWindow, input: HTMLInputElement, text: string): void {
  input.value = text;
  input.dispatchEvent(new window.Event('input', { bubbles: true }) as unknown as Event);
}

function key(window: HappyWindow, input: HTMLInputElement, name: string): void {
  input.dispatchEvent(
    new window.KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
    }) as unknown as Event,
  );
}

function shown(doc: Document): string[] {
  return [...doc.querySelectorAll<HTMLElement>('[role="option"]')]
    .filter((o) => !o.hidden)
    .map((o) => o.textContent ?? '');
}

test('typing opens the list with what matches, the matching part marked, at most data-max', () => {
  const { window, doc, input } = page(single());
  type(window, input, 'hacker');
  expect(input.getAttribute('aria-expanded')).toBe('true');
  expect(shown(doc)).toEqual(['Hacker News', 'Hacker News · Show HN']);
  expect(doc.querySelector('.note')?.textContent).toBe('1 more');
  expect(doc.querySelector('#c-0 mark')?.textContent).toBe('Hacker');
  expect(input.getAttribute('aria-activedescendant')).toBe('c-0');
  expect(doc.getElementById('c-0')?.getAttribute('aria-selected')).toBe('true');
});

test('nothing matching says so; clearing the mark when a match goes', () => {
  const { window, doc, input } = page(single());
  type(window, input, 'hack');
  type(window, input, 'lobsterz');
  expect(shown(doc)).toEqual([]);
  expect(doc.querySelector('.note')?.textContent).toBe('Nothing called “lobsterz”.');
  type(window, input, 'lob');
  expect(doc.querySelector('#c-0 mark')).toBeNull();
  expect(doc.querySelector('#c-3 mark')?.textContent).toBe('Lob');
});

test('the arrows move through the shown options and Enter picks', () => {
  const { window, doc, input } = page(single());
  const changes: unknown[] = [];
  doc.addEventListener('feitio-combobox-change', (e) => changes.push((e as CustomEvent).detail));
  type(window, input, 'hacker');
  key(window, input, 'ArrowDown');
  expect(input.getAttribute('aria-activedescendant')).toBe('c-1');
  key(window, input, 'ArrowDown');
  expect(input.getAttribute('aria-activedescendant')).toBe('c-0');
  key(window, input, 'ArrowUp');
  key(window, input, 'Enter');
  expect(input.value).toBe('Hacker News · Show HN');
  expect(input.getAttribute('aria-expanded')).toBe('false');
  expect(doc.getElementById('c-1')?.hasAttribute('data-chosen')).toBe(true);
  expect((doc.querySelector('input[type="hidden"]') as HTMLInputElement).value).toBe(
    'Hacker News · Show HN',
  );
  expect(changes).toEqual([{ value: 'Hacker News · Show HN', text: 'Hacker News · Show HN' }]);
});

test('Esc closes and keeps what was there: typed text never becomes the value', () => {
  const { window, doc, input } = page(single('', 'Lobsters'));
  type(window, input, 'hack');
  key(window, input, 'Escape');
  expect(input.value).toBe('Lobsters');
  expect(input.getAttribute('aria-expanded')).toBe('false');
  type(window, input, 'whatever');
  input.dispatchEvent(new window.Event('blur') as unknown as Event);
  expect(input.value).toBe('Lobsters');
  expect(doc.querySelector('[data-chosen]')?.textContent).toBe('Lobsters');
});

test('the arrow opens a closed list with every option, the chosen one active', () => {
  const { window, doc, input } = page(single('filter', 'Lobsters'));
  key(window, input, 'ArrowDown');
  expect(input.getAttribute('aria-expanded')).toBe('true');
  expect(shown(doc)).toEqual(['All', 'Hacker News']);
  key(window, input, 'Enter');
  expect(input.value).toBe('All');
});

test('a click opens the list, and a click on an option picks it', () => {
  const { window, doc, input } = page(single('filter'));
  input.click();
  expect(input.getAttribute('aria-expanded')).toBe('true');
  (doc.getElementById('c-1') as HTMLElement).click();
  expect(input.value).toBe('Hacker News');
  input.click();
  doc
    .getElementById('c-2')
    ?.dispatchEvent(new window.Event('pointermove', { bubbles: true }) as unknown as Event);
  expect(input.getAttribute('aria-activedescendant')).toBe('c-2');
});

test('an asynchronous list asks the page, says it is searching, and shows what came back', () => {
  const { window, doc, input } = page(single().replace('data-max="2"', 'data-max="2" data-async'));
  const asked: { query: string; done: (o?: { value: string; text: string }[]) => void }[] = [];
  doc.addEventListener('feitio-combobox-search', (e) => asked.push((e as CustomEvent).detail));
  type(window, input, 'mac');
  type(window, input, 'mac mini');
  expect(doc.querySelector('.note')?.textContent).toBe('Searching…');
  asked[0]?.done([{ value: 'old', text: 'Old' }]);
  expect(doc.querySelector('.note')?.textContent).toBe('Searching…');
  asked[1]?.done([
    { value: '1', text: 'My mac mini' },
    { value: 'Lobsters', text: 'Lobsters' },
  ]);
  expect(shown(doc)).toEqual(['My mac mini', 'Lobsters']);
  expect(doc.querySelector('#c-list-0 mark')?.textContent).toBe('mac mini');
  expect(doc.querySelector('.note')?.textContent).toBe('');
  type(window, input, '');
  expect(doc.querySelector('.note')?.textContent).toBe('');
});

test('a MultiSelector adds a tag per pick and stays open, leaving the picked out', () => {
  const { window, doc, input } = page(multi(['#tdd']));
  const changes: { values?: string[] }[] = [];
  doc.addEventListener('feitio-combobox-change', (e) => changes.push((e as CustomEvent).detail));
  type(window, input, '#te');
  expect(shown(doc)).toEqual(['#testing', '#tech']);
  key(window, input, 'Enter');
  const tags = [...doc.querySelectorAll('.picks > li')].map((li) => li.textContent);
  expect(tags).toEqual(['#tdd', '#testing']);
  expect(doc.querySelector('.picks > li:last-child button')?.getAttribute('aria-label')).toBe(
    'Remove #testing',
  );
  expect(doc.querySelector('.picks > li:last-child svg')).not.toBeNull();
  expect((doc.querySelector('.picks > li:last-child input') as HTMLInputElement).value).toBe(
    '#testing',
  );
  expect(input.value).toBe('');
  expect(input.getAttribute('aria-expanded')).toBe('true');
  expect(shown(doc)).toEqual(['#testing', '#tech', '#homelab'].filter((t) => t !== '#testing'));
  expect(input.hasAttribute('placeholder')).toBe(false);
  expect(changes[0]?.values).toEqual(['#tdd', '#testing']);
});

test('Backspace in the empty field removes the last tag; a tag’s button removes it', () => {
  const { window, doc, input } = page(multi(['#tdd', '#tech']));
  key(window, input, 'Backspace');
  expect([...doc.querySelectorAll('.picks > li')].map((li) => li.textContent)).toEqual(['#tdd']);
  (doc.querySelector('.picks button') as HTMLElement).click();
  expect(doc.querySelectorAll('.picks > li').length).toBe(0);
  expect(input.getAttribute('placeholder')).toBe('Type…');
  expect(input.getAttribute('aria-expanded')).toBe('false');
  key(window, input, 'Backspace');
  expect(doc.querySelectorAll('.picks > li').length).toBe(0);
});

test('at its limit it says so and does not open; removing one opens it again', () => {
  const { window, doc, input } = page(multi(['#tdd'], '2'));
  input.click();
  key(window, input, 'ArrowDown');
  key(window, input, 'Enter');
  expect(doc.querySelector('.limit')?.textContent).toBe('2 of 2');
  expect(input.getAttribute('aria-expanded')).toBe('false');
  input.click();
  expect(input.getAttribute('aria-expanded')).toBe('false');
  (doc.querySelector('.picks button') as HTMLElement).click();
  expect(doc.querySelector('.limit')?.textContent).toBe('');
  (doc.querySelector('.box') as HTMLElement).click();
  expect(input.getAttribute('aria-expanded')).toBe('true');
});

test('a framework that cancels the change renders the tags itself, and the list follows', async () => {
  const { window, doc, input } = page(multi());
  doc.addEventListener('feitio-combobox-change', (e) => e.preventDefault());
  type(window, input, '#tdd');
  key(window, input, 'Enter');
  expect(doc.querySelectorAll('.picks > li').length).toBe(0);
  const li = doc.createElement('li');
  li.dataset.value = '#tdd';
  doc.querySelector('.picks')?.append(li);
  await new Promise((r) => setTimeout(r, 0));
  expect(doc.getElementById('m-0')?.hasAttribute('data-chosen')).toBe(true);
  key(window, input, 'Escape');
  input.dispatchEvent(new window.Event('blur') as unknown as Event);
  expect(input.value).toBe('');
});

test('each one is wired once, and a part of the page can be wired alone', () => {
  const window = new HappyWindow();
  window.document.body.innerHTML = single();
  const box = window.document.querySelector('.feitio-combobox') as unknown as HTMLElement;
  comboboxes(window as unknown as Window, box);
  comboboxes(window as unknown as Window);
  const input = window.document.querySelector(
    'input[role="combobox"]',
  ) as unknown as HTMLInputElement;
  const changes: unknown[] = [];
  box.addEventListener('feitio-combobox-change', () => changes.push(1));
  type(window, input, 'lob');
  key(window, input, 'Enter');
  expect(changes.length).toBe(1);
});
