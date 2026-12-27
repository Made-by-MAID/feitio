/**
 * Keeps a composer's unsent text in the page's storage, or forgets it when there is none. Storage
 * that is missing or refuses (a private window, a full disk) only means the draft is not kept.
 */
export function keepDraft(storage: Storage | undefined, key: string, text: string): void {
  try {
    if (text.trim() === '') storage?.removeItem(key);
    else storage?.setItem(key, text);
  } catch {
    // Not kept: the text is still in the field.
  }
}
