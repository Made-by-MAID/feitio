import { normalLineHeight } from '../../feitio/calculations/make-theme.ts';
import type { Resolved } from '../../tokens/calculations/resolve-tokens.ts';
import type { TokenSet } from '../../tokens/data/token.ts';

/**
 * The library's colours (one group per theme set: `Feitio / casa / day`) and typographies (`Feitio`), as
 * Penpot assets. Assets hold plain values: the tokens are what follow the theme.
 */
export function libraryAssets(
  sets: readonly TokenSet[],
  resolvedBySet: ReadonlyMap<string, ReadonlyMap<string, Resolved>>,
  fontIds: ReadonlyMap<string, string>,
  idOf: (name: string) => string,
  assetPath: string,
  fontMetrics: (family: string) => { ascent: number; descent: number },
): { colors: Record<string, unknown>[]; typographies: Record<string, unknown>[] } {
  const colors = sets.flatMap((set) => {
    const resolved = resolvedBySet.get(set.name);
    return set.tokens
      .filter((token) => token.type === 'color')
      .flatMap((token) => {
        const value = resolved?.get(token.name);
        if (value?.kind !== 'color') return [];
        const path = `${assetPath} / ${set.name.replaceAll('/', ' / ')}`;
        return [
          {
            id: idOf(`color:${set.name}:${token.name}`),
            name: token.name.replace(/^color\./, ''),
            path,
            color: value.value.hex,
            opacity: value.value.opacity,
          },
        ];
      });
  });
  const [base] = sets;
  const resolved = base ? resolvedBySet.get(base.name) : undefined;
  const typographies = (base?.tokens ?? [])
    .filter((token) => token.type === 'typography')
    .flatMap((token) => {
      const value = resolved?.get(token.name);
      if (value?.kind !== 'typography') return [];
      const t = value.value;
      return [
        {
          id: idOf(`typography:${token.name}`),
          name: token.name.replace(/^typography\./, ''),
          path: assetPath,
          fontId: fontIds.get(t.family) ?? '',
          fontFamily: t.family,
          fontVariantId: `normal-${t.weight}`,
          fontSize: String(t.size),
          fontWeight: String(t.weight),
          fontStyle: 'normal',
          lineHeight: String(t.lineHeight ?? normalLineHeight(fontMetrics(t.family), t.size)),
          letterSpacing: String(t.letterSpacing),
          textTransform: 'none',
        },
      ];
    });
  return { colors, typographies };
}
