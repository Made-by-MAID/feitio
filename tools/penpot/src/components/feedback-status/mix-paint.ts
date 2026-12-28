import { oklchToRgba } from '../../modules/color/calculations/oklch-to-rgba.ts';
import type { Oklch } from '../../modules/color/data/rgba.ts';
import type { Paint } from '../../modules/design/data/node.ts';

function toLinear(byte: number): number {
  const v = byte / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

/** An sRGB hex and its opacity as OKLCH (Björn Ottosson's matrices, the inverse of oklchToRgba). */
function toOklch(paint: Paint): Oklch {
  const hex = paint.value.hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => toLinear(Number.parseInt(hex.slice(i, i + 2), 16))) as [
    number,
    number,
    number,
  ];
  const lc = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mc = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const sc = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * lc + 0.793617785 * mc - 0.0040720468 * sc;
  const a = 1.9779984951 * lc - 2.428592205 * mc + 0.4505937099 * sc;
  const bb = 0.0259040371 * lc + 0.7827717662 * mc - 0.808675766 * sc;
  const h = (Math.atan2(bb, a) * 180) / Math.PI;
  return { l, c: Math.hypot(a, bb), h: h < 0 ? h + 360 : h, alpha: paint.value.opacity };
}

function shorterHue(from: number, to: number, t: number): number {
  const turn = ((to - from + 540) % 360) - 180;
  return (from + turn * t + 360) % 360;
}

/**
 * CSS `color-mix(in oklch, a share, b)`: lightness and chroma premultiplied by alpha, the hue the short
 * way round; without b, the mix is with `transparent` (a at `share` of its opacity). The result has no
 * token of its own: Feitio writes it in its CSS, not as a token.
 */
export function mixPaint(a: Paint, share: number, b?: Paint): Paint {
  const first = toOklch(a);
  if (!b) return { value: { hex: a.value.hex, opacity: first.alpha * share } };
  const second = toOklch(b);
  const alpha = first.alpha * share + second.alpha * (1 - share);
  function premultiplied(key: 'l' | 'c'): number {
    return (first[key] * first.alpha * share + second[key] * second.alpha * (1 - share)) / alpha;
  }
  const h = shorterHue(first.h, second.h, 1 - share);
  return { value: oklchToRgba({ l: premultiplied('l'), c: premultiplied('c'), h, alpha }) };
}
