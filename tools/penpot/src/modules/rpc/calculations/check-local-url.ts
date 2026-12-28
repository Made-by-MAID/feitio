/** The Penpot base URL, if it is on this machine (127.0.0.1); anything else throws, so the token never leaves it. */
export function checkLocalUrl(url: string): string {
  const parsed = new URL(url);
  if (parsed.hostname !== '127.0.0.1' || parsed.username || parsed.protocol !== 'http:') {
    throw new Error(`Penpot must be reached at http://127.0.0.1, not ${parsed.origin}`);
  }
  return parsed.origin;
}
