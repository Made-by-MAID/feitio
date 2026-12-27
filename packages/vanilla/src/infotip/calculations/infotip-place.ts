/** A box on the screen, in pixels. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Where the bubble goes: its corner, whether it hangs below the "i", and where its point sits along it. */
export interface TipPlace {
  left: number;
  top: number;
  below: boolean;
  /** From the bubble's left edge to the middle of the "i". */
  arrow: number;
}

/**
 * Places the bubble against the "i", its point touching it (gap is the point's height): below when
 * there is room, else above; its left edge a little before the "i" so the point sits under it, and
 * never past the window's edges (margin).
 */
export function tipPlace(
  mark: Box,
  bubble: { width: number; height: number },
  window: { width: number; height: number },
  gap: number,
  margin: number,
): TipPlace {
  const middle = mark.left + mark.width / 2;
  const room = Math.max(margin, window.width - bubble.width - margin);
  const left = Math.min(Math.max(margin, mark.left - gap), room);
  const fitsBelow = mark.top + mark.height + gap + bubble.height <= window.height - margin;
  const fitsAbove = mark.top - gap - bubble.height >= margin;
  const below = fitsBelow || !fitsAbove;
  const top = below ? mark.top + mark.height + gap : mark.top - gap - bubble.height;
  const arrow = Math.min(
    Math.max(gap * 2, middle - left),
    Math.max(gap * 2, bubble.width - gap * 2),
  );
  return { left, top, below, arrow };
}
