/** One of Feitio's hand-drawn icons: 24×24, ink lines of one width, and the odd filled dot. */
export type Icon = {
  readonly name: string;
  readonly strokeWidth: number;
  readonly paths: readonly { readonly d: string; readonly filled: boolean }[];
};
