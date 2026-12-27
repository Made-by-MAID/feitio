import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import { trees } from '../index.ts';

const markup = `<fieldset class="feitio-tree" data-count="{n} of {total}"><legend>Permissions</legend>
<div class="group"><div class="head"><label><input type="checkbox" data-group data-mixed><strong>Posts</strong></label><span class="count">2 of 3</span><button type="button" class="toggle" aria-expanded="true"></button></div>
<div class="items"><label><input type="checkbox" value="read" checked>Read</label><label><input type="checkbox" value="approve" checked>Approve</label><label><input type="checkbox" value="publish">Publish</label></div></div>
<div class="group"><div class="head"><label><input type="checkbox" data-group><strong>Schedules</strong></label><span class="count">0 of 1</span><button type="button" class="toggle" aria-expanded="false"></button></div>
<div class="items" hidden><label><input type="checkbox" value="see">See</label></div></div></fieldset>`;

function page(): { window: HappyWindow; doc: Document } {
  const window = new HappyWindow();
  window.document.body.innerHTML = markup;
  trees(window as unknown as Window);
  return { window, doc: window.document as unknown as Document };
}

function box(doc: Document, selector: string): HTMLInputElement {
  return doc.querySelector(selector) as HTMLInputElement;
}

test('a group partly on starts mixed: the dash', () => {
  const { doc } = page();
  const group = box(doc, '.group:first-of-type input[data-group]');
  expect(group.indeterminate).toBe(true);
  expect(group.checked).toBe(false);
});

test('checking a group checks all of it and says the new count', () => {
  const { doc } = page();
  const values: string[][] = [];
  doc.addEventListener('feitio-tree-change', (e) => values.push((e as CustomEvent).detail.values));
  box(doc, '.group:first-of-type input[data-group]').click();
  expect(
    [...doc.querySelectorAll<HTMLInputElement>('.group:first-of-type .items input')].every(
      (i) => i.checked,
    ),
  ).toBe(true);
  expect(doc.querySelector('.group:first-of-type .count')?.textContent).toBe('3 of 3');
  expect(box(doc, '.group:first-of-type input[data-group]').indeterminate).toBe(false);
  expect(values).toEqual([['read', 'approve', 'publish']]);
  box(doc, '.group:first-of-type input[data-group]').click();
  expect(doc.querySelector('.group:first-of-type .count')?.textContent).toBe('0 of 3');
});

test('an item follows into its group: all on is on, one off is mixed', () => {
  const { doc } = page();
  box(doc, 'input[value="see"]').click();
  expect(box(doc, '.group:last-child input[data-group]').checked).toBe(true);
  box(doc, 'input[value="read"]').click();
  const first = box(doc, '.group:first-of-type input[data-group]');
  expect(first.indeterminate).toBe(true);
  expect(first.hasAttribute('data-mixed')).toBe(true);
  expect(doc.querySelector('.group:first-of-type .count')?.textContent).toBe('1 of 3');
});

test('the button opens and closes its group', () => {
  const { doc } = page();
  const toggle = doc.querySelector('.group:last-child .toggle') as HTMLElement;
  toggle.click();
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  expect((doc.querySelector('.group:last-child .items') as HTMLElement).hidden).toBe(false);
  toggle.click();
  expect((doc.querySelector('.group:last-child .items') as HTMLElement).hidden).toBe(true);
});

test('wired once, and one tree can be wired alone', () => {
  const window = new HappyWindow();
  window.document.body.innerHTML = markup;
  const tree = window.document.querySelector('.feitio-tree') as unknown as HTMLElement;
  trees(window as unknown as Window, tree);
  trees(window as unknown as Window);
  const toggle = tree.querySelector('.group:last-child .toggle') as HTMLElement;
  toggle.click();
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
});
