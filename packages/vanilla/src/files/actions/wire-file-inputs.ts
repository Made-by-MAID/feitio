import { takeFiles } from './take-files.ts';

/** The inputs whose change the drop itself dispatched: their files were checked already. */
const dropped = new WeakSet<HTMLInputElement>();

function areaOf(target: EventTarget | null): { box: HTMLElement; input: HTMLInputElement } | null {
  const element = target as HTMLElement | null;
  const box = element?.closest?.<HTMLElement>('.feitio-file-input');
  const input = box?.querySelector<HTMLInputElement>('input[type="file"]');
  if (!box || !input || input.disabled) return null;
  return { box, input };
}

/**
 * Wires the FileInputs of a page by delegation: the button (a label for the input) always works and
 * dropping on the area is a shortcut. While files are dragged over it the area says what dropping
 * does; chosen or dropped, the files are checked one by one (takeFiles).
 */
export function wireFileInputs(window: Window, root: Document | HTMLElement): void {
  root.addEventListener('dragover', (event) => {
    const area = areaOf(event.target);
    if (!area) return;
    event.preventDefault();
    area.box.dataset.over = '';
  });
  root.addEventListener('dragleave', (event) => {
    const area = areaOf(event.target);
    const to = (event as DragEvent).relatedTarget as Node | null;
    if (area && !(to && area.box.contains(to))) delete area.box.dataset.over;
  });
  root.addEventListener('drop', (event) => {
    const area = areaOf(event.target);
    if (!area) return;
    event.preventDefault();
    delete area.box.dataset.over;
    const files = [...((event as DragEvent).dataTransfer?.files ?? [])];
    if (takeFiles(window, area.input, files).length === 0) return;
    dropped.add(area.input);
    const Change = (window as Window & typeof globalThis).Event;
    area.input.dispatchEvent(new Change('change', { bubbles: true }));
    dropped.delete(area.input);
  });
  root.addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement;
    if (input.type !== 'file' || !input.closest('.feitio-file-input') || dropped.has(input)) return;
    takeFiles(window, input, [...(input.files ?? [])]);
  });
}
