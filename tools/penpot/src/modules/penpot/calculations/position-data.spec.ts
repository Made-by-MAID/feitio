import { describe, expect, test } from 'bun:test';
import type { TextNode } from '../../design/data/node.ts';
import { positionData } from './position-data.ts';

const ink = { value: { hex: '#2d211a', opacity: 1 } };
function text(
  value: string,
  family: string,
  size: number,
  lineHeight: number,
  letterSpacing = 0,
): TextNode {
  return {
    kind: 'text',
    key: 't',
    name: 't',
    text: value,
    h: 'auto',
    v: 'auto',
    style: { family, weight: 700, size, lineHeight, letterSpacing, color: ink },
  };
}
const metrics = {
  measure: (t: string) => t.length * 10,
  metrics: (style: { family: string }) =>
    style.family === 'Alegreya' ? { ascent: 1.016, descent: 0.345 } : { ascent: 0.9, descent: 0.3 },
};

describe('positionData', () => {
  test('one line, as Penpot measured "Feitio" at 56px, line height 1.08', () => {
    const [line] = positionData(
      text('Feitio', 'Alegreya Sans', 56, 1.08),
      { x: 174, y: 120, w: 127, h: 61 },
      ['Feitio'],
      metrics,
    );
    expect(line).toMatchObject({
      x: 174,
      y: 183,
      height: 67,
      y1: -4,
      y2: 63,
      width: 60,
      fontSize: '56px',
      fontFamily: '"Alegreya Sans"',
      letterSpacing: 'normal',
      text: 'Feitio',
    });
  });

  test('a wrapped paragraph: the line keeps the space it broke at, the next line one line height down', () => {
    const lines = positionData(
      text('Tokens and icons', 'Alegreya', 38, 1.3, -1),
      { x: 110, y: 415, w: 700, h: 99 },
      ['Tokens and', 'icons'],
      metrics,
    );
    expect(lines.map((l) => [l.text, l.y1, l.height])).toEqual([
      ['Tokens and ', -2, 52],
      ['icons', 47.390625, 52],
    ]);
    expect(lines[0]).toMatchObject({ fontFamily: 'Alegreya', letterSpacing: '-1px', y: 465 });
  });

  test('line breaks of the text start new paragraphs; italic and underline carry over', () => {
    const node = {
      ...text('A\nB', 'Alegreya', 10, 1),
      style: { ...text('', 'Alegreya', 10, 1).style, italic: true, underline: true },
    };
    const lines = positionData(node, { x: 0, y: 0, w: 10, h: 20 }, ['A', 'B'], metrics);
    expect(lines.map((l) => l.text)).toEqual(['A', 'B']);
    expect(lines[0]).toMatchObject({ fontStyle: 'italic', textDecoration: 'underline' });
  });
});
