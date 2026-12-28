import type { PenpotToken, TokenSet, TokenTheme } from '../data/token.ts';
import { typographies } from '../data/typographies.ts';
import { controlTokens } from './control-tokens.ts';
import { dtcgToPenpot } from './dtcg-to-penpot.ts';
import { flattenDtcg } from './flatten-dtcg.ts';

export type FeitioTokenFiles = {
  readonly base: Record<string, unknown>;
  readonly themes: readonly {
    readonly name: string;
    readonly mode: string;
    readonly file: Record<string, unknown>;
  }[];
  readonly baseCss: string;
};

function penpotTokens(file: Record<string, unknown>): PenpotToken[] {
  return flattenDtcg(file).flatMap((token) => dtcgToPenpot(token) ?? []);
}

/**
 * Feitio's tokens as Penpot sets and themes: `base` holds what every theme shares (plus the control
 * sizes of base.css and the typography combinations), one set per theme and mode holds the colours,
 * and each mode is a theme that turns on `base` and its colours.
 */
export function buildTokenLibrary(files: FeitioTokenFiles): {
  sets: TokenSet[];
  themes: TokenTheme[];
} {
  const own = penpotTokens(files.base);
  // Feitio's own typographies win; the toolkit's fill in the names Feitio does not have (yet).
  const extra = typographies.filter((t) => !own.some((o) => o.name === t.name));
  const base: TokenSet = {
    name: 'base',
    tokens: [...own, ...controlTokens(files.baseCss), ...extra],
  };
  const themed = files.themes.map((theme) => ({
    set: { name: `${theme.name}/${theme.mode}`, tokens: penpotTokens(theme.file) },
    theme: { group: theme.name, name: theme.mode, sets: ['base', `${theme.name}/${theme.mode}`] },
  }));
  return { sets: [base, ...themed.map((t) => t.set)], themes: themed.map((t) => t.theme) };
}
