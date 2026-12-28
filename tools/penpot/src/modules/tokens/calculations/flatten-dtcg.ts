import type { DtcgToken } from '../data/token.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function walk(
  node: Record<string, unknown>,
  path: readonly string[],
  inheritedType: string,
): DtcgToken[] {
  const type = typeof node.$type === 'string' ? node.$type : inheritedType;
  if ('$value' in node) {
    const description = typeof node.$description === 'string' ? node.$description : '';
    return [{ path, type, value: node.$value, description }];
  }
  return Object.entries(node)
    .filter(([key, child]) => !key.startsWith('$') && isRecord(child))
    .flatMap(([key, child]) => walk(child as Record<string, unknown>, [...path, key], type));
}

/** The tokens of a DTCG (W3C Design Tokens) file, in file order, each with the type it inherits. */
export function flattenDtcg(file: Record<string, unknown>): DtcgToken[] {
  return walk(file, [], 'unknown');
}
