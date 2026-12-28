/** A token of a DTCG file once its groups are flattened: its path, its type (inherited) and its value. */
export type DtcgToken = {
  readonly path: readonly string[];
  readonly type: string;
  readonly value: unknown;
  readonly description: string;
};

/**
 * A Penpot design token as the `set-token` change takes it. `type` is Penpot's DTCG spelling
 * (`color`, `spacing`, `fontSizes`...); `value` is a string, a list of font families, a typography
 * map or a list of shadows.
 */
export type PenpotToken = {
  readonly name: string;
  readonly type: PenpotTokenType;
  readonly value: string | readonly string[] | TypographyValue | readonly ShadowValue[];
  readonly description: string;
};

export type PenpotTokenType =
  | 'color'
  | 'spacing'
  | 'sizing'
  | 'dimension'
  | 'borderRadius'
  | 'borderWidth'
  | 'fontFamilies'
  | 'fontSizes'
  | 'fontWeights'
  | 'number'
  | 'shadow'
  | 'typography';

export type TypographyValue = {
  readonly fontFamily: readonly string[];
  readonly fontSize: string;
  readonly fontWeight: string;
  /** Absent: the text keeps its font's own line (CSS normal). */
  readonly lineHeight?: string;
  readonly letterSpacing?: string;
};

export type ShadowValue = {
  readonly offsetX: string;
  readonly offsetY: string;
  readonly blur: string;
  readonly spread: string;
  readonly color: string;
  readonly inset: boolean;
};

/** A token set of the library: its name in Penpot (`/` makes groups) and its tokens. */
export type TokenSet = { readonly name: string; readonly tokens: readonly PenpotToken[] };

/** A theme: a group and a name in Penpot, and the sets it turns on. */
export type TokenTheme = {
  readonly group: string;
  readonly name: string;
  readonly sets: readonly string[];
};
