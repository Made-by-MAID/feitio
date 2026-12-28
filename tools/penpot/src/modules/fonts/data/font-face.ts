/** One @font-face of Feitio's fonts.css: a family in one weight and style, from one file. */
export type FontFace = {
  readonly family: string;
  readonly weight: number;
  readonly style: 'normal' | 'italic';
  readonly file: string;
};

/** What text needs from a font to be laid out: how wide a run is and how tall a line is. */
export type TextMeasurer = {
  /** Width in px of `text` set in this face at `size` px, with `letterSpacing` px after each letter. */
  readonly width: (text: string, face: FaceKey, size: number, letterSpacing: number) => number;
  /** The face's ascent and descent over its em (the line height "normal" is their sum). */
  readonly metrics: (face: FaceKey) => { readonly ascent: number; readonly descent: number };
};

export type FaceKey = {
  readonly family: string;
  readonly weight: number;
  readonly style: 'normal' | 'italic';
};
