import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../../test-support/feitio-fixture.ts';
import type { DesignNode, FrameNode, TextNode } from '../../design/data/node.ts';
import type { ComponentDoc } from '../../docs/data/component-doc.ts';
import { docBoards } from './doc-boards.ts';

const doc: ComponentDoc = {
  name: 'Button',
  slug: 'button',
  group: 'actions',
  lede: 'Does.',
  when: ['To save.'],
  whenNot: ['To go elsewhere.'],
  states: ['Hover: lifts.'],
  writing: [],
  accessibility: ['A real button.'],
  anatomy: { demo: { html: '<b>x</b>' }, parts: ['Box', 'Label'] },
  pairs: [
    { good: { html: 'a', why: 'Verb and object.' }, bad: { html: 'b', why: 'OK says nothing.' } },
  ],
  attributes: [{ name: 'data-size', values: '"small"', use: 'Small.' }],
};
const picture = {
  id: 'm',
  width: 200,
  height: 80,
  mtype: 'image/png',
  shown: { width: 100, height: 40 },
};

function words(node: DesignNode): string[] {
  return node.kind === 'text'
    ? [(node as TextNode).text]
    : node.kind === 'frame'
      ? (node as FrameNode).children.flatMap(words)
      : [];
}

describe('docBoards', async () => {
  const { theme } = await feitioFixture();

  test('one board per thing the docs say, in order, the empty ones left out', () => {
    const boards = docBoards(theme, doc);
    expect(boards.map((b) => b.key)).toEqual([
      'when',
      'when-not',
      'anatomy',
      'do-dont',
      'states',
      'a11y',
      'props',
    ]);
    expect(words(boards[0] as FrameNode)).toEqual(['When to use', '— To save.']);
  });

  test('the anatomy numbers its parts, on the picture too; do and don’t sit side by side with their pictures', () => {
    const boards = docBoards(theme, doc, {
      anatomy: { ...picture, parts: [{ x: 10, y: 5, w: 20, h: 20 }] },
      pairs: [{ good: picture, bad: picture }],
    });
    const anatomy = boards.find((b) => b.key === 'anatomy') as FrameNode;
    expect(words(anatomy)).toEqual(['Anatomy', '1', '1', 'Box', '2', 'Label']);
    const pair = (boards.find((b) => b.key === 'do-dont') as FrameNode).children[1] as FrameNode;
    expect(pair.layout?.dir).toBe('row');
    expect((pair.children[0] as FrameNode).children[1]).toMatchObject({
      kind: 'image',
      width: 100,
      height: 40,
    });
    expect(words(pair)).toEqual(['Do', 'Verb and object.', 'Don’t', 'OK says nothing.']);
  });

  test('without pairs, do and don’t come from when and when not; a page with nothing has no boards', () => {
    const boards = docBoards(theme, { ...doc, pairs: [], anatomy: undefined });
    expect(words(boards.find((b) => b.key === 'do-dont') as FrameNode)).toContain(
      'To go elsewhere.',
    );
    expect(
      docBoards(theme, {
        ...doc,
        when: [],
        whenNot: [],
        states: [],
        accessibility: [],
        anatomy: undefined,
        pairs: [],
        attributes: [],
      }),
    ).toEqual([]);
  });

  test('a wide picture is scaled down to fit the board', () => {
    const wide = { ...picture, shown: { width: 2000, height: 100 } };
    const pair = (
      docBoards(theme, doc, { pairs: [{ good: wide }] }).find(
        (b) => b.key === 'do-dont',
      ) as FrameNode
    ).children[1] as FrameNode;
    expect(((pair.children[0] as FrameNode).children[1] as DesignNode).width).toBeLessThan(300);
  });
});
