import {
  type ComboboxOption,
  fillWords,
  nextOptionIndex,
} from '../calculations/combobox-search.ts';
import { type ComboboxParts, optionsOf, showOptions } from './show-options.ts';

/** What a pick or a removal says (feitio-combobox-change), cancelable: a framework that owns the
 * picks cancels it and renders them itself. */
export interface ComboboxChangeDetail {
  /** The value picked or removed. */
  value: string;
  text: string;
  /** MultiSelector: every value picked after the change, in order. */
  values?: string[];
  /** MultiSelector: false when the value was removed. */
  picked?: boolean;
}

/** What an asynchronous Combobox asks the page (feitio-combobox-search): search for the query, then
 * call done, with the options found (or none, when the page put them in the list itself). */
export interface ComboboxSearchDetail {
  query: string;
  done: (options?: ComboboxOption[]) => void;
}

const wired = new WeakSet<HTMLElement>();

/**
 * Wires every Combobox and MultiSelector under root (root itself included), each only once: typing
 * filters the list, the arrows move through it, Enter or a click picks, Esc and leaving close it and
 * keep what was there. A MultiSelector adds a tag per pick, removes one by its button or the last by
 * Backspace in the empty field, and stays open between picks. Changes say so in a
 * feitio-combobox-change event.
 */
export function wireComboboxes(window: Window, root: ParentNode): void {
  const boxes = [...root.querySelectorAll<HTMLElement>('.feitio-combobox')];
  if ((root as Element).matches?.('.feitio-combobox')) boxes.unshift(root as HTMLElement);
  for (const box of boxes) {
    if (wired.has(box)) continue;
    const input = box.querySelector<HTMLInputElement>('input[role="combobox"]');
    const pop = box.querySelector<HTMLElement>('.pop');
    const list = box.querySelector<HTMLElement>('[role="listbox"]');
    const note = box.querySelector<HTMLElement>('.note');
    if (!input || !pop || !list || !note) continue;
    wired.add(box);
    wireOne(window, { box, input, pop, list, note, multiple: box.hasAttribute('data-multiple') });
  }
}

function wireOne(window: Window, parts: ComboboxParts): void {
  const { box, input, pop, list, multiple } = parts;
  const doc = window.document;
  const picks = box.querySelector<HTMLElement>('.picks');
  const placeholder = input.getAttribute('placeholder');
  const first = list.querySelector<HTMLElement>('[data-chosen]');
  let chosen: ComboboxOption | undefined = first
    ? { value: first.dataset.value ?? '', text: first.textContent ?? '' }
    : undefined;
  let shown: HTMLElement[] = [];
  let active: HTMLElement | undefined;
  let busy = false;
  let asked = 0;

  function isOpen(): boolean {
    return !pop.hidden;
  }

  function pickedValues(): string[] {
    return [...(picks?.querySelectorAll<HTMLElement>(':scope > li') ?? [])].map(
      (li) => li.dataset.value ?? '',
    );
  }

  function isFull(): boolean {
    const limit = Number(box.dataset.limit);
    return multiple && Boolean(limit) && pickedValues().length >= limit;
  }

  function setActive(option: HTMLElement | undefined, scroll = true): void {
    active = option;
    for (const o of optionsOf(parts)) o.setAttribute('aria-selected', String(o === option));
    if (option) {
      input.setAttribute('aria-activedescendant', option.id);
      if (scroll) option.scrollIntoView?.({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }

  function refresh(query: string): void {
    shown = showOptions(window, parts, query, busy);
    const keep = active && shown.includes(active) ? active : undefined;
    const current = query.trim() ? undefined : shown.find((o) => o.hasAttribute('data-chosen'));
    setActive(keep ?? current ?? shown[0]);
  }

  function open(query: string): void {
    if (input.disabled || isFull()) return;
    pop.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    active = undefined;
    refresh(query);
    // Too close to the window's end, it opens from the field's end instead.
    pop.removeAttribute('data-align');
    if (pop.getBoundingClientRect().right > window.innerWidth)
      pop.setAttribute('data-align', 'end');
  }

  function close(): void {
    pop.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    setActive(undefined);
    input.value = multiple ? '' : (chosen?.text ?? '');
  }

  function say(detail: ComboboxChangeDetail): boolean {
    return box.dispatchEvent(
      new (window as Window & typeof globalThis).CustomEvent('feitio-combobox-change', {
        bubbles: true,
        cancelable: true,
        detail,
      }),
    );
  }

  /** After the picks changed (here or by a framework): the list, the limit and the placeholder. */
  function syncPicks(): void {
    const values = pickedValues();
    for (const o of optionsOf(parts))
      o.toggleAttribute('data-chosen', values.includes(o.dataset.value ?? ''));
    const limit = box.querySelector<HTMLElement>('.limit');
    const max = Number(box.dataset.limit);
    if (limit)
      limit.textContent = isFull()
        ? fillWords(box.dataset.full ?? '', { n: values.length, max })
        : '';
    if (placeholder !== null) {
      if (values.length) input.removeAttribute('placeholder');
      else input.setAttribute('placeholder', placeholder);
    }
    if (!isOpen()) return;
    if (isFull()) close();
    else refresh(input.value);
  }

  function addPick(value: string, text: string): void {
    if (!picks) return;
    const li = doc.createElement('li');
    li.dataset.value = value;
    const word = doc.createElement('span');
    word.textContent = text;
    const button = doc.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', fillWords(box.dataset.remove ?? '', { item: text }));
    const icon = box.querySelector(':scope > .model > svg')?.cloneNode(true);
    if (icon) button.append(icon);
    li.append(word, button);
    if (box.dataset.name) {
      const hidden = doc.createElement('input');
      hidden.type = 'hidden';
      hidden.name = box.dataset.name;
      hidden.value = value;
      li.append(hidden);
    }
    picks.append(li);
  }

  function pick(option: HTMLElement): void {
    const value = option.dataset.value ?? '';
    const text = option.textContent ?? '';
    if (!multiple) {
      if (say({ value, text })) {
        for (const o of optionsOf(parts)) o.toggleAttribute('data-chosen', o === option);
        const hidden = box.querySelector<HTMLInputElement>(':scope > input[type="hidden"]');
        if (hidden) hidden.value = value;
      }
      chosen = { value, text };
      close();
      return;
    }
    const values = pickedValues();
    if (values.includes(value) || isFull()) return;
    const index = shown.indexOf(option);
    if (say({ value, text, values: [...values, value], picked: true })) addPick(value, text);
    input.value = '';
    syncPicks();
    // The next option takes the place of the one picked, so several go in a row.
    if (isOpen()) setActive(shown[Math.min(index, shown.length - 1)]);
  }

  function remove(li: HTMLElement): void {
    const value = li.dataset.value ?? '';
    const text = li.querySelector('span')?.textContent ?? '';
    const values = pickedValues().filter((v) => v !== value);
    if (say({ value, text, values, picked: false })) li.remove();
    syncPicks();
  }

  function search(query: string): void {
    const ask = ++asked;
    busy = true;
    const done = (options?: ComboboxOption[]): void => {
      if (ask !== asked) return;
      busy = false;
      if (options) {
        const values = multiple ? pickedValues() : [chosen?.value];
        list.replaceChildren(
          ...options.map((o, i) => {
            const li = doc.createElement('div');
            li.setAttribute('role', 'option');
            li.tabIndex = -1;
            li.id = `${list.id}-${i}`;
            li.dataset.value = o.value;
            if (values.includes(o.value)) li.setAttribute('data-chosen', '');
            li.textContent = o.text;
            return li;
          }),
        );
      }
      if (isOpen()) refresh(input.value);
    };
    const detail: ComboboxSearchDetail = { query, done };
    box.dispatchEvent(
      new (window as Window & typeof globalThis).CustomEvent('feitio-combobox-search', {
        bubbles: true,
        detail,
      }),
    );
  }

  input.addEventListener('input', () => {
    const query = input.value;
    if (box.hasAttribute('data-async') && query.trim()) search(query);
    else {
      asked += 1;
      busy = false;
    }
    active = undefined;
    if (isOpen()) refresh(query);
    else open(query);
  });

  input.addEventListener('click', () => {
    if (isOpen()) return;
    open('');
    if (!multiple) input.select();
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen()) {
        open('');
        return;
      }
      const next = nextOptionIndex(event.key, active ? shown.indexOf(active) : -1, shown.length);
      if (next !== undefined) setActive(shown[next]);
    } else if (event.key === 'Enter' && isOpen()) {
      event.preventDefault();
      if (active) pick(active);
    } else if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      close();
    } else if (event.key === 'Backspace' && multiple && input.value === '') {
      const last = picks?.querySelector<HTMLElement>(':scope > li:last-child');
      if (last) remove(last);
    }
  });

  input.addEventListener('blur', () => {
    if (isOpen()) close();
    else if (multiple) input.value = '';
  });

  // The list keeps the focus in the field: a click picks without leaving it.
  list.addEventListener('pointerdown', (event) => event.preventDefault());
  list.addEventListener('mousedown', (event) => event.preventDefault());
  list.addEventListener('click', (event) => {
    const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
    if (option && list.contains(option)) pick(option);
  });
  list.addEventListener('pointermove', (event) => {
    const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
    if (option && option !== active) setActive(option, false);
  });

  if (multiple && picks) {
    box.addEventListener('click', (event) => {
      const target = event.target as Element;
      const button = target.closest('button');
      if (button && picks.contains(button)) {
        const li = button.closest<HTMLElement>('li');
        input.focus();
        if (li) remove(li);
        return;
      }
      if (target === input || pop.contains(target) || input.disabled) return;
      input.focus();
      open(input.value);
    });
    // A framework that renders the picks itself: the list and the limit follow.
    new (window as Window & typeof globalThis).MutationObserver(syncPicks).observe(picks, {
      childList: true,
    });
  }
}
