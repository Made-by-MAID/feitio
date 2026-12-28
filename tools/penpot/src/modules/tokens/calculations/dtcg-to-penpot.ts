import { oklchToRgba } from '../../color/calculations/oklch-to-rgba.ts';
import type { DtcgToken, PenpotToken, PenpotTokenType } from '../data/token.ts';

type Dimension = { value: number; unit: string };

function isDimension(value: unknown): value is Dimension {
  return typeof value === 'object' && value !== null && 'value' in value && 'unit' in value;
}

function dimension(value: unknown): string {
  return isDimension(value) ? `${value.value}${value.unit}` : String(value);
}

function bare(value: unknown): string {
  return isDimension(value) ? String(value.value) : String(value);
}

/** The Penpot type of a DTCG dimension, from the group it lives in: Penpot binds tokens by type. */
function dimensionType(group: string, name: string): PenpotTokenType {
  if (group === 'space' || group === 'inset') return 'spacing';
  if (group === 'measure' || group === 'size') return 'sizing';
  if (group === 'font-size') return 'fontSizes';
  if (group === 'radius') return 'borderRadius';
  if (group === 'border' || (group === 'focus' && name === 'width')) return 'borderWidth';
  return 'dimension';
}

function color(value: unknown): string | undefined {
  const v = value as { colorSpace?: string; components?: number[]; alpha?: number };
  if (v?.colorSpace !== 'oklch' || !v.components) return undefined;
  const [l = 0, c = 0, h = 0] = v.components;
  const { hex, opacity } = oklchToRgba({ l, c, h, alpha: v.alpha ?? 1 });
  if (opacity === 1) return hex;
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function shadow(value: unknown): PenpotToken['value'] {
  const v = value as Record<string, unknown>;
  return [
    {
      offsetX: bare(v.offsetX),
      offsetY: bare(v.offsetY),
      blur: bare(v.blur),
      spread: bare(v.spread),
      color: String(v.color),
      inset: v.inset === true,
    },
  ];
}

/**
 * A typography as Penpot keeps it: the families as a list, sizes with their unit. Without a line height
 * the text keeps its font's own line (CSS normal): 1.2 for Alegreya Sans, the face Feitio sets UI in.
 */
function typography(value: unknown): PenpotToken['value'] {
  const v = value as Record<string, unknown>;
  return {
    fontFamily: [String(v.fontFamily)],
    fontSize: dimension(v.fontSize),
    fontWeight: String(v.fontWeight),
    lineHeight: v.lineHeight === undefined ? '1.2' : String(v.lineHeight),
    ...(v.letterSpacing === undefined ? {} : { letterSpacing: dimension(v.letterSpacing) }),
  };
}

/**
 * A Feitio token as a Penpot token, or undefined when Penpot has no type for it (durations, easings)
 * or the value is in a form Feitio does not use.
 */
export function dtcgToPenpot(token: DtcgToken): PenpotToken | undefined {
  const name = token.path.join('.');
  const [group = '', leaf = ''] = token.path;
  const base = { name, description: token.description };
  switch (token.type) {
    case 'color': {
      const value = color(token.value);
      return value === undefined ? undefined : { ...base, type: 'color', value };
    }
    case 'dimension':
      return { ...base, type: dimensionType(group, leaf), value: dimension(token.value) };
    case 'fontFamily':
      return { ...base, type: 'fontFamilies', value: [String((token.value as string[])[0])] };
    case 'fontWeight':
      return { ...base, type: 'fontWeights', value: String(token.value) };
    case 'number':
      return { ...base, type: 'number', value: String(token.value) };
    case 'shadow':
      return { ...base, type: 'shadow', value: shadow(token.value) };
    case 'typography':
      return { ...base, type: 'typography', value: typography(token.value) };
    default:
      return undefined;
  }
}
