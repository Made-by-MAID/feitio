import { fillWords } from '../../combobox/calculations/combobox-search.ts';
import { groupState } from '../calculations/tree-state.ts';

/** What a CheckboxTree says when its choices change (feitio-tree-change): every value checked. */
export interface TreeChangeDetail {
  values: string[];
}

const wired = new WeakSet<HTMLElement>();

/**
 * Wires every CheckboxTree under root (root itself included), each only once: a group's checkbox
 * checks or clears all its items, and follows them (on, off, or mixed with a dash), with its count;
 * the button beside it opens and closes the group. Changes say so in a feitio-tree-change event.
 */
export function wireTrees(window: Window, root: ParentNode): void {
  const trees = [...root.querySelectorAll<HTMLElement>('.feitio-tree')];
  if ((root as Element).matches?.('.feitio-tree')) trees.unshift(root as HTMLElement);
  for (const tree of trees) {
    if (wired.has(tree)) continue;
    wired.add(tree);
    for (const group of tree.querySelectorAll<HTMLElement>('.group')) follow(tree, group);
    tree.addEventListener('change', (event) => {
      const box = event.target as HTMLInputElement;
      const group = box.closest<HTMLElement>('.group');
      if (!group) return;
      if (box.hasAttribute('data-group'))
        for (const item of items(group)) item.checked = box.checked;
      follow(tree, group);
      const values = [...tree.querySelectorAll<HTMLInputElement>('.items input[type="checkbox"]')]
        .filter((i) => i.checked)
        .map((i) => i.value);
      const detail: TreeChangeDetail = { values };
      tree.dispatchEvent(
        new (window as Window & typeof globalThis).CustomEvent('feitio-tree-change', {
          bubbles: true,
          detail,
        }),
      );
    });
    tree.addEventListener('click', (event) => {
      const toggle = (event.target as Element).closest<HTMLElement>('.toggle');
      const group = toggle?.closest<HTMLElement>('.group');
      const panel = group?.querySelector<HTMLElement>('.items');
      if (!toggle || !panel) return;
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
    });
  }
}

function items(group: HTMLElement): HTMLInputElement[] {
  return [...group.querySelectorAll<HTMLInputElement>('.items input[type="checkbox"]')];
}

/** A group's checkbox and count, from its items. */
function follow(tree: HTMLElement, group: HTMLElement): void {
  const all = items(group);
  const state = groupState(all.map((i) => i.checked));
  const box = group.querySelector<HTMLInputElement>('input[data-group]');
  if (box) {
    box.checked = state === 'on';
    box.indeterminate = state === 'mixed';
    box.toggleAttribute('data-mixed', state === 'mixed');
  }
  const count = group.querySelector<HTMLElement>('.count');
  if (count)
    count.textContent = fillWords(tree.dataset.count ?? '', {
      n: all.filter((i) => i.checked).length,
      total: all.length,
    });
}
