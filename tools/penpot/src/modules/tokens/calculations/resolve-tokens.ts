import type { Rgba } from '../../color/data/rgba.ts';
import type { PenpotToken, ShadowValue, TypographyValue } from '../data/token.ts';

export type Typography = {
  readonly family: string;
  readonly size: number;
  readonly weight: number;
  /** Absent: the font's own line (CSS normal). */
  readonly lineHeight?: number;
  readonly letterSpacing: number;
};

export type Shadow = {
  readonly x: number;
  readonly y: number;
  readonly blur: number;
  readonly spread: number;
  readonly color: Rgba;
  /** Drawn inside the box (CSS `inset`). */
  readonly inset?: boolean;
};

/** A token's value as the shapes need it: px numbers, colours apart from their opacity. */
export type Resolved =
  | { readonly kind: 'number'; readonly value: number }
  | { readonly kind: 'color'; readonly value: Rgba }
  | { readonly kind: 'family'; readonly value: string }
  | { readonly kind: 'shadow'; readonly value: Shadow }
  | { readonly kind: 'typography'; readonly value: Typography };

function parseColor(text: string): Rgba {
  const rgba = text.match(/^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/);
  if (!rgba) return { hex: text, opacity: 1 };
  const [, r, g, b, a] = rgba;
  const hex = [r, g, b].map((v) => Number(v).toString(16).padStart(2, '0')).join('');
  return { hex: `#${hex}`, opacity: Number(a) };
}

/**
 * Every token resolved to the value a shape needs, following `{references}` and turning rem into px
 * with the base font size (Penpot's default is 16, as the browser's).
 */
export function resolveTokens(
  tokens: readonly PenpotToken[],
  baseFontSize: number,
): Map<string, Resolved> {
  const byName = new Map(tokens.map((token) => [token.name, token]));
  const resolved = new Map<string, Resolved>();

  function reference(text: string): Resolved | undefined {
    const ref = text.match(/^\{(.+)\}$/)?.[1];
    if (ref === undefined) return undefined;
    const token = byName.get(ref);
    if (!token) throw new Error(`token ${ref} is referenced but does not exist`);
    return resolve(token);
  }

  function num(text: string): number {
    const ref = reference(text);
    if (ref) return ref.value as number;
    return text.endsWith('rem') ? Number.parseFloat(text) * baseFontSize : Number.parseFloat(text);
  }

  function color(text: string): Rgba {
    return (reference(text)?.value as Rgba | undefined) ?? parseColor(text);
  }

  function family(families: readonly string[]): string {
    const first = families[0] ?? '';
    return (reference(first)?.value as string | undefined) ?? first;
  }

  function resolve(token: PenpotToken): Resolved {
    const known = resolved.get(token.name);
    if (known) return known;
    const value = token.value;
    let result: Resolved;
    if (token.type === 'color') result = { kind: 'color', value: color(value as string) };
    else if (token.type === 'fontFamilies')
      result = { kind: 'family', value: family(value as string[]) };
    else if (token.type === 'shadow') {
      const [s] = value as readonly ShadowValue[];
      result = {
        kind: 'shadow',
        value: {
          x: num(s?.offsetX ?? '0'),
          y: num(s?.offsetY ?? '0'),
          blur: num(s?.blur ?? '0'),
          spread: num(s?.spread ?? '0'),
          color: color(s?.color ?? '#000000'),
        },
      };
    } else if (token.type === 'typography') {
      const v = value as TypographyValue;
      result = {
        kind: 'typography',
        value: {
          family: family(v.fontFamily),
          size: num(v.fontSize),
          weight: num(v.fontWeight),
          ...(v.lineHeight === undefined ? {} : { lineHeight: num(v.lineHeight) }),
          letterSpacing: num(v.letterSpacing ?? '0'),
        },
      };
    } else result = { kind: 'number', value: num(value as string) };
    resolved.set(token.name, result);
    return result;
  }

  for (const token of tokens) resolve(token);
  return resolved;
}
