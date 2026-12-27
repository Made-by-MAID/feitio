/**
 * Whether a scrolled box shows its end, give or take `slack` pixels: a person reading there wants new
 * messages to keep it there; one reading above does not want to be pulled down.
 */
export function nearEnd(
  box: { scrollTop: number; clientHeight: number; scrollHeight: number },
  slack = 24,
): boolean {
  return box.scrollHeight - box.scrollTop - box.clientHeight <= slack;
}

/** Whether a key sends the message: Enter alone; Shift+Enter breaks the line, and Enter that ends an IME composition does neither. */
export function sendKey(event: { key: string; shiftKey: boolean; isComposing?: boolean }): boolean {
  return event.key === 'Enter' && !event.shiftKey && !event.isComposing;
}

/** Whether there is anything to send: words, not only spaces and line breaks. */
export function canSend(text: string): boolean {
  return text.trim() !== '';
}

/** Where a composer keeps its unsent text, so it survives a reload. */
export function draftKey(id: string): string {
  return `feitio-chat-draft:${id}`;
}
