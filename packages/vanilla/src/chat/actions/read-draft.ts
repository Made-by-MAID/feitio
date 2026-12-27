/** A composer's unsent text from the page's storage, or '' when there is none or storage refuses. */
export function readDraft(storage: Storage | undefined, key: string): string {
  try {
    return storage?.getItem(key) ?? '';
  } catch {
    return '';
  }
}
