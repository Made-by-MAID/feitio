import type { Box, TextNode, TextStyle } from '../../design/data/node.ts';

/** What a text's position data needs to know about its font. */
export type TextMetrics = {
  readonly measure: (text: string, style: TextStyle) => number;
  readonly metrics: (style: TextStyle) => { readonly ascent: number; readonly descent: number };
};

/** A length the way the browser's layout keeps it: in 1/64 of a pixel. */
function layoutUnit(value: number): number {
  return Math.floor(value * 64) / 64;
}

function family(name: string): string {
  return name.includes(' ') ? `"${name}"` : name;
}

/**
 * Where each line of a text is drawn, as Penpot stores it (`position-data`) after measuring a text in
 * the browser: each line's glyph box (ascent plus descent, rounded to the pixel as the browser does,
 * centred in the line), its run of text (a wrapped line keeps its last space) and its style. With it, a
 * text draws everywhere (viewer, thumbnails, exports) without first being opened in the workspace.
 */
export function positionData(
  node: TextNode,
  box: Box,
  lines: readonly string[],
  text: TextMetrics,
): Record<string, unknown>[] {
  const { style } = node;
  const { ascent, descent } = text.metrics(style);
  const content = Math.round(ascent * style.size) + Math.round(descent * style.size);
  const line = style.size * style.lineHeight;
  const first = Math.floor((line - content) / 2);
  const paragraphs = node.text.split('\n');
  let paragraph = 0;
  let used = '';
  return lines.map((run, i) => {
    // A line that does not end its paragraph keeps the space it broke at.
    used = used === '' ? run : `${used} ${run}`;
    const ends = used.length >= (paragraphs[paragraph] ?? '').length;
    const words = ends ? run : `${run} `;
    if (ends) {
      paragraph += 1;
      used = '';
    }
    const y1 = first + layoutUnit(line) * i;
    const width = text.measure(words, style);
    return {
      x: box.x,
      y: box.y + y1 + content,
      width,
      height: content,
      x1: 0,
      y1,
      x2: width,
      y2: y1 + content,
      fontStyle: style.italic ? 'italic' : 'normal',
      textTransform: 'none',
      fontSize: `${style.size}px`,
      fontWeight: String(style.weight),
      textDecoration: style.underline ? 'underline' : 'none',
      letterSpacing: style.letterSpacing === 0 ? 'normal' : `${style.letterSpacing}px`,
      fills: [{ fillColor: style.color.value.hex, fillOpacity: style.color.value.opacity }],
      direction: 'ltr',
      fontFamily: family(style.family),
      text: words,
    };
  });
}
