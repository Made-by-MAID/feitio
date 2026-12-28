import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { proposalCardComponent, proposalCardSet } from './proposal-card.ts';

describe('proposalCardSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = proposalCardSet(theme, icons.get('check') as Icon);
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;

  test('waiting: lifted paper in ink, Accept the one orange', () => {
    const card = find('pending');
    expect(card.shadows?.[0]?.token).toBe('shadow.lift');
    expect(card.stroke?.paint.token).toBe('color.text');
    const actions = card.children.find((c) => c.key === 'actions') as FrameNode;
    expect(actions.children.map((c) => (c as FrameNode).fill?.token)).toEqual([
      'color.accent',
      'color.surface-top',
    ]);
  });

  test('refusing: the reason field opens, focused', () => {
    const reason = find('refusing').children.find((c) => c.key === 'reason') as FrameNode;
    const line = reason.children[1] as FrameNode;
    expect((line.children[0] as FrameNode).shadows?.[0]?.value.spread).toBe(7);
  });

  test('decided: a record on the line, no buttons, no shadow', () => {
    const card = find('refused');
    expect(card.shadows).toBeUndefined();
    expect(card.stroke?.paint.token).toBe('color.line');
    expect(card.children.map((c) => c.key)).toEqual(['head', 'changes', 'record']);
    expect(proposalCardComponent.reference('proposal-card', ['accepted'])).toContain(
      'data-status="ok"',
    );
  });
});
