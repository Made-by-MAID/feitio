import { describe, expect, test } from 'bun:test';
import type { Bound, DesignNode, FlexLayout, FrameNode, Laid, TextNode } from '../data/node.ts';
import { layOut } from './lay-out.ts';

// Every character is 10px wide; a line is 20px (size 10, line height 2).
function measure(text: string): number {
  return text.length * 10;
}
const ink = { value: { hex: '#000000', opacity: 1 } };

function text(key: string, value: string, extra: Partial<TextNode> = {}): TextNode {
  const style = { family: 'F', weight: 400, size: 10, lineHeight: 2, letterSpacing: 0, color: ink };
  return { kind: 'text', key, name: key, text: value, h: 'auto', v: 'auto', style, ...extra };
}

function px(value: number): Bound<number> {
  return { value };
}

function flex(dir: 'row' | 'column', extra: Partial<FlexLayout> = {}): FlexLayout {
  return {
    dir,
    gap: px(0),
    padding: [px(0), px(0), px(0), px(0)],
    align: 'start',
    justify: 'start',
    ...extra,
  };
}

function frame(key: string, children: DesignNode[], extra: Partial<FrameNode> = {}): FrameNode {
  return { kind: 'frame', key, name: key, h: 'auto', v: 'auto', children, ...extra };
}

function boxes(laid: Laid): Record<string, number[]> {
  const out: Record<string, number[]> = {
    [laid.node.key]: [laid.box.x, laid.box.y, laid.box.w, laid.box.h],
  };
  for (const child of laid.children) Object.assign(out, boxes(child));
  return out;
}

describe('layOut', () => {
  test('a button: hugs its word plus padding, centred, and never shorter than its least height', () => {
    const button = frame('button', [text('label', 'Save')], {
      layout: flex('row', {
        padding: [px(5), px(16), px(5), px(16)],
        align: 'center',
        justify: 'center',
      }),
      minH: 44,
    });
    expect(boxes(layOut(button, { x: 100, y: 50 }, measure))).toEqual({
      button: [100, 50, 72, 44],
      label: [116, 62, 40, 20],
    });
  });

  test('icon and word with a gap; a text width is rounded up to the pixel', () => {
    const tag = frame(
      'tag',
      [frame('icon', [], { h: 'fix', v: 'fix', width: 16, height: 16 }), text('word', 'ok')],
      {
        layout: flex('row', { gap: px(4), align: 'center' }),
      },
    );
    const odd = (t: string) => t.length * 10.3;
    expect(boxes(layOut(tag, { x: 0, y: 0 }, odd))).toEqual({
      tag: [0, 0, 41, 20],
      icon: [0, 2, 16, 16],
      word: [20, 0, 21, 20],
    });
  });

  test('filling children share the room a fixed board leaves, with space between', () => {
    const bar = frame('bar', [text('a', 'ab', { h: 'fill' }), text('b', 'cd', { h: 'fill' })], {
      layout: flex('row', { gap: px(10) }),
      h: 'fix',
      width: 110,
    });
    expect(boxes(layOut(bar, { x: 0, y: 0 }, measure))).toEqual({
      bar: [0, 0, 110, 20],
      a: [0, 0, 50, 20],
      b: [60, 0, 50, 20],
    });
    const spread = frame('spread', [text('a', 'ab'), text('b', 'cd')], {
      layout: flex('row', { justify: 'space-between' }),
      h: 'fix',
      width: 100,
    });
    expect(boxes(layOut(spread, { x: 0, y: 0 }, measure)).b).toEqual([80, 0, 20, 20]);
  });

  test('a column of a fixed width: children that fill across stretch, a long text wraps', () => {
    const card = frame(
      'card',
      [text('title', 'Title'), text('body', 'ab cd ef gh', { h: 'fill' })],
      {
        layout: flex('column', { gap: px(8), padding: [px(10), px(10), px(10), px(10)] }),
        h: 'fix',
        width: 80,
      },
    );
    const laid = layOut(card, { x: 0, y: 0 }, measure);
    expect(boxes(laid)).toEqual({
      card: [0, 0, 80, 88],
      title: [10, 10, 50, 20],
      body: [10, 38, 60, 40],
    });
    expect(laid.children[1]?.lines).toEqual(['ab cd', 'ef gh']);
  });

  test('a hugging column stretches the children that fill across to its widest child', () => {
    const list = frame(
      'list',
      [text('long', 'abcdef'), frame('line', [], { h: 'fill', v: 'fix', height: 1 })],
      {
        layout: flex('column', { align: 'center' }),
      },
    );
    expect(boxes(layOut(list, { x: 0, y: 0 }, measure))).toEqual({
      list: [0, 0, 60, 21],
      long: [0, 0, 60, 20],
      line: [0, 20, 60, 1],
    });
  });

  test('a fixed text box wraps at its own width; a fixed height wins', () => {
    const note = text('note', 'ab cd', { h: 'fix', width: 30, v: 'fix', height: 50 });
    expect(boxes(layOut(note, { x: 0, y: 0 }, measure))).toEqual({ note: [0, 0, 30, 50] });
  });

  test('a row that wraps puts what does not fit on the next line', () => {
    const set = frame(
      'set',
      ['a', 'b', 'c'].map((k) => frame(k, [], { h: 'fix', v: 'fix', width: 40, height: 10 })),
      {
        layout: flex('row', {
          gap: px(10),
          crossGap: px(5),
          wrap: true,
          padding: [px(1), px(1), px(1), px(1)],
        }),
        h: 'fix',
        width: 102,
      },
    );
    expect(boxes(layOut(set, { x: 0, y: 0 }, measure))).toEqual({
      set: [0, 0, 102, 27],
      a: [1, 1, 40, 10],
      b: [51, 1, 40, 10],
      c: [1, 16, 40, 10],
    });
  });

  test('a board without layout keeps its children where they say, and the end and centre alignments', () => {
    const icon = frame(
      'icon',
      [
        {
          kind: 'path',
          key: 'p',
          name: 'p',
          d: 'M0 0L1 1',
          h: 'fix',
          v: 'fix',
          width: 10,
          height: 10,
          at: { x: 2, y: 3 },
        },
      ],
      {
        h: 'fix',
        v: 'fix',
        width: 24,
        height: 24,
      },
    );
    expect(boxes(layOut(icon, { x: 10, y: 10 }, measure))).toEqual({
      icon: [10, 10, 24, 24],
      p: [12, 13, 10, 10],
    });
    const end = frame('end', [text('a', 'ab', { alignSelf: 'end' })], {
      layout: flex('column', { justify: 'end' }),
      h: 'fix',
      v: 'fix',
      width: 50,
      height: 50,
    });
    expect(boxes(layOut(end, { x: 0, y: 0 }, measure)).a).toEqual([30, 30, 20, 20]);
    const centre = frame('c', [text('a', 'ab')], {
      layout: flex('row', { justify: 'center' }),
      h: 'fix',
      width: 50,
    });
    expect(boxes(layOut(centre, { x: 0, y: 0 }, measure)).a).toEqual([15, 0, 20, 20]);
  });

  test('margins push a child along and across the line, and count in the size of a hugging board', () => {
    const row = frame(
      'row',
      [
        frame('icon', [], { h: 'fix', v: 'fix', width: 10, height: 10, margin: [2, 3, 0, 1] }),
        text('a', 'ab'),
      ],
      {
        layout: flex('row'),
      },
    );
    expect(boxes(layOut(row, { x: 0, y: 0 }, measure))).toEqual({
      row: [0, 0, 34, 20],
      icon: [1, 2, 10, 10],
      a: [14, 0, 20, 20],
    });
  });

  test('a child pinned to the bottom stays out of the flow and spans the board', () => {
    const tab = frame(
      'tab',
      [
        text('a', 'abc'),
        frame('bar', [], { h: 'fix', v: 'fix', width: 1, height: 3, pinBottom: true }),
      ],
      {
        layout: flex('row', { padding: [px(0), px(2), px(0), px(2)], align: 'center' }),
        minH: 44,
      },
    );
    expect(boxes(layOut(tab, { x: 0, y: 0 }, measure))).toEqual({
      tab: [0, 0, 34, 44],
      a: [2, 12, 30, 20],
      bar: [0, 41, 34, 3],
    });
  });
});
