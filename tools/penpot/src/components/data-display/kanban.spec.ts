import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { cardHeight, folder, kanbanComponent, kanbanSet } from './kanban.ts';

describe('kanbanSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = kanbanSet(theme, {
    check: icons.get('check') as Icon,
    down: icons.get('chevron-down') as Icon,
    plus: icons.get('plus') as Icon,
  });
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;

  test('the folders’ sizes and a card’s height', () => {
    expect(folder).toMatchObject({ tab: 36, col: 272, colEmpty: 176, minHeight: 416 });
    expect(cardHeight(false)).toBe(150);
    expect(cardHeight(true)).toBeCloseTo(143.6, 5);
  });

  test('a folder: the raised body in ink, its tab, the seam covered; an empty one dashed and narrow', () => {
    const [ideas, , review] = find('board').children as FrameNode[];
    const [body, tab, seam] = (ideas as FrameNode).children as [FrameNode, FrameNode, FrameNode];
    expect(body).toMatchObject({
      fill: { token: 'color.surface-raised' },
      stroke: { style: 'solid' },
    });
    expect(tab.at).toEqual({ x: 1, y: 1 });
    expect(seam).toMatchObject({ height: 1, at: { x: 1, y: 35 } });
    expect((review as FrameNode).width).toBe(176);
    const reviewBody = (review as FrameNode).children[0] as FrameNode;
    expect(reviewBody.stroke?.style).toBe('dashed');
    expect((reviewBody.children[0] as TextNode).style.italic).toBe(true);
  });

  test('a card: lifted paper under its tape, the move button at its end', () => {
    const ideas = find('board').children[0] as FrameNode;
    const wrapper = (ideas.children[0] as FrameNode).children[0] as FrameNode;
    const [paper, tape] = wrapper.children as [FrameNode, FrameNode];
    expect(paper.shadows?.[0]?.token).toBe('shadow.lift');
    expect(tape).toMatchObject({ width: 56, opacity: 0.8, at: { y: -8 } });
    const move = paper.children[2] as FrameNode;
    expect(move.alignSelf).toBe('end');
    expect((move.children.at(-1) as FrameNode).instanceOf).toBe('icon/chevron-down');
  });

  test('dragging: the folder that takes it in accent, with the landing place', () => {
    const review = find('dragging').children[2] as FrameNode;
    const body = review.children[0] as FrameNode;
    expect(body.stroke?.paint.token).toBe('color.accent');
    expect((body.children[1] as FrameNode).stroke).toMatchObject({
      style: 'dashed',
      paint: { token: 'color.accent' },
    });
  });

  test('on a phone: a tab per stage, the dot full when it has cards', () => {
    const tabs = find('phone').children[0] as FrameNode;
    const dots = (tabs.children as FrameNode[]).map((t) => (t.children[0] as FrameNode).fill);
    expect(dots[0]).toBeDefined();
    expect(dots[2]).toBeUndefined();
  });

  test('creating: the new card’s form, focused, in place of the add button; the folders grow to it', () => {
    const writing = find('creating').children[1] as FrameNode;
    expect(writing.height).toBeCloseTo(36 + 24 + 150 + 40 + 191.2 + 16, 5);
    const body = writing.children[0] as FrameNode;
    const draft = body.children.at(-1) as FrameNode;
    expect(draft.key).toBe('draft');
    const paper = draft.children[0] as FrameNode;
    expect((paper.children[1] as FrameNode).halo?.paint.token).toBe('color.surface');
    expect(((paper.children[2] as FrameNode).children[0] as FrameNode).fill?.token).toBe(
      'color.accent',
    );
  });

  test('the reference', () => {
    expect(kanbanComponent.reference('kanban', ['creating'])).toContain(
      'class="feitio-kanban-card draft"',
    );
    expect(kanbanComponent.reference('kanban', ['dragging'])).toContain('data-over');
    expect(kanbanComponent.reference('kanban', ['board'])).toContain('class="add"');
    expect(kanbanComponent.reference('kanban', ['phone'])).toContain('width: 360px');
  });
});
