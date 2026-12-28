import type { Oklch, Rgba } from '../data/rgba.ts';

function toGamma(linear: number): number {
  const v = Math.min(1, Math.max(0, linear));
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
}

function toHexByte(channel: number): string {
  return Math.round(toGamma(channel) * 255)
    .toString(16)
    .padStart(2, '0');
}

/**
 * OKLCH to an sRGB hex and an opacity, through OKLab with Björn Ottosson's matrices (the same ones
 * Feitio's contrast checks use), clamped to the gamut the way a browser draws it.
 */
export function oklchToRgba({ l, c, h, alpha }: Oklch): Rgba {
  const hue = (h * Math.PI) / 180;
  const a = c * Math.cos(hue);
  const b = c * Math.sin(hue);
  const lCone = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mCone = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const sCone = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * lCone - 3.3077115913 * mCone + 0.2309699292 * sCone;
  const g = -1.2684380046 * lCone + 2.6097574011 * mCone - 0.3413193965 * sCone;
  const bl = -0.0041960863 * lCone - 0.7034186147 * mCone + 1.707614701 * sCone;
  return { hex: `#${toHexByte(r)}${toHexByte(g)}${toHexByte(bl)}`, opacity: alpha };
}
