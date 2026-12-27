import { checkFiles, type RefusalWords } from '../calculations/file-checks.ts';

/** The words a FileInput carries in its data attributes, with the defaults in Portuguese. */
function refusalWords(box: HTMLElement): RefusalWords {
  return {
    typeError: box.dataset.typeError ?? '“{name}” não entrou: use {types}.',
    sizeError: box.dataset.sizeError ?? '“{name}” não entrou: passa de {size}.',
    types: box.dataset.types ?? '',
    size: box.dataset.size ?? '',
  };
}

/** Puts these files in the input, when the browser lets a page set them (DataTransfer). */
function setFiles(window: Window, input: HTMLInputElement, files: File[]): void {
  const Transfer = (window as Window & { DataTransfer?: typeof DataTransfer }).DataTransfer;
  if (!Transfer) return;
  const transfer = new Transfer();
  for (const file of files) transfer.items.add(file);
  input.files = transfer.files;
}

/**
 * Checks the files a FileInput received (chosen or dropped), one by one: the good ones stay in the
 * input and go to the page in a feitio-files event ({ files, refused }); each refused one gets an
 * ErrorMessage, from the component's template, with its name and the reason.
 */
export function takeFiles(window: Window, input: HTMLInputElement, files: File[]): File[] {
  const box = input.closest<HTMLElement>('.feitio-file-input');
  if (!box) return files;
  const result = checkFiles(
    files,
    {
      accept: input.accept,
      maxSize: box.dataset.maxSize ? Number(box.dataset.maxSize) : undefined,
      multiple: input.multiple,
    },
    refusalWords(box),
  );
  const accepted = result.accepted.map((index) => files[index] as File);
  setFiles(window, input, accepted);
  const list = box.querySelector<HTMLElement>('.refused');
  const template = box.querySelector('template');
  if (list) {
    list.replaceChildren();
    for (const words of result.refused) {
      const model = template?.content.firstElementChild ?? template?.firstElementChild;
      const message =
        (model?.cloneNode(true) as HTMLElement | undefined) ??
        window.document.createElement('span');
      message.append(words);
      list.append(message);
    }
  }
  input.dispatchEvent(
    new (window as Window & typeof globalThis).CustomEvent('feitio-files', {
      bubbles: true,
      detail: { files: accepted, refused: result.refused },
    }),
  );
  return accepted;
}
