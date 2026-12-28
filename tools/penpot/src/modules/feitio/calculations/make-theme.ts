import type { Rgba } from '../../color/data/rgba.ts';
import type { Bound, Paint, TextStyle } from '../../design/data/node.ts';
import type { Resolved, Shadow, Typography } from '../../tokens/calculations/resolve-tokens.ts';

/** Token values for the component designs, each bound to its token. Asking for a missing token throws. */
export type Theme = {
  readonly color: (name: string) => Paint;
  readonly num: (name: string) => Bound<number>;
  readonly shadow: (name: string) => Bound<Shadow>;
  /** A text style from a typography token, in a colour token. */
  readonly text: (typography: string, color: string) => TextStyle;
};

export function makeTheme(resolved: ReadonlyMap<string, Resolved>): Theme {
  function get(name: string, kind: Resolved['kind']): unknown {
    const value = resolved.get(name);
    if (!value || value.kind !== kind) throw new Error(`no ${kind} token named ${name}`);
    return value.value;
  }
  function color(name: string): Paint {
    return { value: get(`color.${name}`, 'color') as Rgba, token: `color.${name}` };
  }
  return {
    color,
    num: (name) => ({ value: get(name, 'number') as number, token: name }),
    shadow: (name) => ({
      value: get(`shadow.${name}`, 'shadow') as Shadow,
      token: `shadow.${name}`,
    }),
    text(typography, colorName) {
      const t = get(`typography.${typography}`, 'typography') as Typography;
      return {
        family: t.family,
        weight: t.weight,
        size: t.size,
        lineHeight: t.lineHeight,
        letterSpacing: t.letterSpacing,
        color: color(colorName),
        typography: `typography.${typography}`,
      };
    },
  };
}
