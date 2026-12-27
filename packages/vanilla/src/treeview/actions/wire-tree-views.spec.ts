import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import { treeViews } from '../index.ts';

// tasks/ open (done/ closed, its items waiting in a template; README.md a link; notes.md not a link);
// career/ closed; inbox/ open and empty.
const markup = `<div class="feitio-treeview"><ul role="tree" aria-label="Memory">
<li role="none"><div role="treeitem" class="row" aria-level="1" aria-expanded="true" tabindex="-1" data-id="tasks"><span class="name">tasks/</span></div>
<ul role="group">
<li role="none"><div role="treeitem" class="row" aria-level="2" aria-expanded="false" tabindex="-1" data-id="done"><span class="name">done/</span></div><ul role="group" hidden><template><li role="none"><div role="treeitem" class="row" aria-level="3" tabindex="-1" data-id="old"><span class="name">old.md</span></div></li></template></ul></li>
<li role="none"><a role="treeitem" class="row" aria-level="2" tabindex="0" data-id="readme" href="#readme" aria-current="page"><span class="name">README.md</span></a></li>
<li role="none"><div role="treeitem" class="row" aria-level="2" tabindex="-1" data-id="notes"><span class="name">notes.md</span></div></li>
</ul></li>
<li role="none"><div role="treeitem" class="row" aria-level="1" aria-expanded="false" tabindex="-1" data-id="career"><span class="name">career/</span></div><ul role="group" hidden><template><li role="none"><div role="treeitem" class="row" aria-level="2" tabindex="-1" data-id="cv"><span class="name">cv.md</span></div></li></template></ul></li>
<li role="none"><div role="treeitem" class="row" aria-level="1" aria-expanded="true" tabindex="-1" data-id="inbox"><span class="name">inbox/</span></div><ul role="group"><li role="none" class="empty">Nothing here.</li></ul></li>
</ul></div>`;

function page() {
  const window = new HappyWindow();
  window.document.body.innerHTML = markup;
  treeViews(window as unknown as Window);
  const doc = window.document as unknown as Document;
  const row = (id: string) => doc.querySelector(`[data-id="${id}"]`) as HTMLElement;
  const focused = () => (doc.activeElement as HTMLElement | null)?.dataset.id;
  const press = (key: string, at = doc.activeElement as HTMLElement) => {
    const event = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    at.dispatchEvent(event as unknown as Event);
    return event;
  };
  return { window, doc, row, focused, press };
}

test('focus on a row makes it the one Tab stop', () => {
  const { doc, row } = page();
  row('tasks').focus();
  expect(row('tasks').tabIndex).toBe(0);
  expect(row('readme').tabIndex).toBe(-1);
  expect(doc.querySelectorAll('[tabindex="0"]').length).toBe(1);
});

test('the arrows move through the rows in sight, skipping a closed folder’s items', () => {
  const { row, focused, press } = page();
  row('tasks').focus();
  press('ArrowDown');
  expect(focused()).toBe('done');
  press('ArrowDown');
  expect(focused()).toBe('readme');
  press('End');
  expect(focused()).toBe('inbox');
  press('ArrowUp');
  expect(focused()).toBe('career');
  press('Home');
  expect(focused()).toBe('tasks');
});

test('right opens a closed folder: its items come out of the template, once', () => {
  const { doc, row, focused, press } = page();
  const toggles: unknown[] = [];
  doc.addEventListener('feitio-treeview-toggle', (e) => toggles.push((e as CustomEvent).detail));
  row('done').focus();
  press('ArrowRight');
  expect(row('done').getAttribute('aria-expanded')).toBe('true');
  expect(row('old')).not.toBeNull();
  expect((row('done').nextElementSibling as HTMLElement).hidden).toBe(false);
  expect(doc.querySelector('[data-id="done"] + ul > template')).toBeNull();
  expect(toggles).toEqual([{ id: 'done', open: true }]);
  press('ArrowRight');
  expect(focused()).toBe('old');
  press('ArrowLeft');
  expect(focused()).toBe('done');
  press('ArrowLeft');
  expect(row('done').getAttribute('aria-expanded')).toBe('false');
  press('ArrowRight');
  expect(doc.querySelectorAll('[data-id="old"]').length).toBe(1);
});

test('closing a folder with the focus inside brings the focus to it', () => {
  const { row, focused, press } = page();
  row('readme').focus();
  press('ArrowLeft');
  expect(focused()).toBe('tasks');
  row('notes').focus();
  row('tasks').click();
  expect(focused()).toBe('tasks');
  expect(row('tasks').getAttribute('aria-expanded')).toBe('false');
});

test('a framework that draws the rows prevents the toggle, and nothing changes here', () => {
  const { doc, row, press } = page();
  doc.addEventListener('feitio-treeview-toggle', (e) => e.preventDefault());
  row('career').focus();
  press('Enter');
  expect(row('career').getAttribute('aria-expanded')).toBe('false');
  expect(row('cv')).toBeNull();
});

test('a click on a folder opens it; on an item that is not a link, it is picked', () => {
  const { doc, row, focused } = page();
  const picked: string[] = [];
  doc.addEventListener('feitio-treeview-activate', (e) =>
    picked.push((e as CustomEvent).detail.id),
  );
  row('career').click();
  expect(row('career').getAttribute('aria-expanded')).toBe('true');
  expect(focused()).toBe('career');
  row('notes').click();
  row('readme').click();
  expect(picked).toEqual(['notes']);
});

test('Enter picks an item; on a link it lets the link go', () => {
  const { doc, row, press } = page();
  const picked: string[] = [];
  doc.addEventListener('feitio-treeview-activate', (e) =>
    picked.push((e as CustomEvent).detail.id),
  );
  row('notes').focus();
  expect(press('Enter').defaultPrevented).toBe(true);
  row('readme').focus();
  expect(press('Enter').defaultPrevented).toBe(false);
  expect(picked).toEqual(['notes']);
});

test('typing jumps to a name; letters typed together search together', () => {
  const { row, focused, press } = page();
  row('tasks').focus();
  press('n');
  expect(focused()).toBe('notes');
  press('c');
  // "nc" matches nothing: the focus stays.
  expect(focused()).toBe('notes');
});

test('a key the tree does not use, or one from outside a row, is left alone', () => {
  const { doc, row, press } = page();
  row('tasks').focus();
  expect(press('Tab').defaultPrevented).toBe(false);
  expect(
    press('ArrowDown', doc.querySelector('[role="tree"]') as HTMLElement).defaultPrevented,
  ).toBe(false);
  (doc.querySelector('.empty') as HTMLElement).click();
});

test('wiring twice adds nothing, and a tree can be wired as the root', () => {
  const { window, doc, row, focused, press } = page();
  treeViews(window as unknown as Window, doc.querySelector('.feitio-treeview') as HTMLElement);
  row('tasks').focus();
  press('ArrowDown');
  expect(focused()).toBe('done');
});
