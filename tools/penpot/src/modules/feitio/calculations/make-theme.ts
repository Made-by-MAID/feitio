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

/**
 * A font's own line height at a size, as the browser computes CSS `normal`: its ascent and its descent,
 * each rounded to the pixel, over the size.
 */
export function normalLineHeight(
  metrics: { ascent: number; descent: number },
  size: number,
): number {
  return (Math.round(metrics.ascent * size) + Math.round(metrics.descent * size)) / size;
}

/**
 * Token values bound to their tokens. `fontMetrics` gives a family's ascent and descent over its em, for
 * the typographies that keep the font's own line.
 */
export function makeTheme(
  resolved: ReadonlyMap<string, Resolved>,
  fontMetrics: (family: string) => { ascent: number; descent: number },
): Theme {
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
        lineHeight: t.lineHeight ?? normalLineHeight(fontMetrics(t.family), t.size),
        letterSpacing: t.letterSpacing,
        color: color(colorName),
        typography: `typography.${typography}`,
      };
    },
  };
}
