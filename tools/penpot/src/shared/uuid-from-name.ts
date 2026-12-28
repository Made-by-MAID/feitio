import { createHash } from 'node:crypto';

const urlNamespace = '6ba7b811-9dad-11d1-80b4-00c04fd430c8';

/**
 * A stable uuid (RFC 4122, version 5, URL namespace) for a name: the same object gets the same id on
 * every sync, so a sync replaces what the last one made instead of adding a copy.
 */
export function uuidFromName(name: string): string {
  const namespace = Buffer.from(urlNamespace.replaceAll('-', ''), 'hex');
  const bytes = createHash('sha1').update(namespace).update(name, 'utf8').digest().subarray(0, 16);
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x50;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = bytes.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
