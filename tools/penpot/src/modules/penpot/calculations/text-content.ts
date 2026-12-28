import type { TextNode } from '../../design/data/node.ts';

/** The rich-text content of a Penpot text: one paragraph per line break of the text, all in one style. */
export function textContent(node: TextNode, fontId: string): Record<string, unknown> {
  const { style } = node;
  const fontStyle = style.italic ? 'italic' : 'normal';
  const attrs = {
    fontId,
    fontFamily: style.family,
    fontVariantId: `${fontStyle}-${style.weight}`,
    fontSize: String(style.size),
    fontWeight: String(style.weight),
    fontStyle,
    lineHeight: String(style.lineHeight),
    letterSpacing: String(style.letterSpacing),
    textDecoration: style.underline ? 'underline' : 'none',
    textTransform: 'none',
    fills: [{ fillColor: style.color.value.hex, fillOpacity: style.color.value.opacity }],
  };
  return {
    type: 'root',
    children: [
      {
        type: 'paragraph-set',
        children: node.text.split('\n').map((line) => ({
          type: 'paragraph',
          textAlign: 'left',
          ...attrs,
          children: [{ text: line, ...attrs }],
        })),
      },
    ],
  };
}
