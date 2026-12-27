/** Schemes a link may use; anything else (javascript:, data:, vbscript:) is not a link. */
const SAFE_SCHEMES = new Set(['http', 'https', 'mailto']);

/**
 * The address a link may keep, or undefined when it is not safe: web and mail addresses, and
 * addresses inside the site (/page, #part, ./file, page.html). Spaces and control characters inside an
 * address make it no link at all, since a browser would strip them and read another scheme.
 */
export function safeHref(address: string): string | undefined {
  const href = address.trim();
  if (href === '' || [...href].some((c) => c <= ' ' || c === '\u007f')) return undefined;
  const scheme = href.match(/^([a-z][a-z0-9+.-]*):/i)?.[1];
  if (scheme === undefined) return href;
  return SAFE_SCHEMES.has(scheme.toLowerCase()) ? href : undefined;
}
