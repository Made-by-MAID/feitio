/** A colour as Penpot stores it on a fill or a stroke: hex without alpha, and the opacity apart. */
export type Rgba = { readonly hex: string; readonly opacity: number };

/** A colour in OKLCH: lightness from 0 to 1, chroma from 0 (grey) up, hue in degrees, alpha 0 to 1. */
export type Oklch = {
  readonly l: number;
  readonly c: number;
  readonly h: number;
  readonly alpha: number;
};
