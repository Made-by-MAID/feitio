import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { chatThreadComponent, chatThreadSet, messageTextWidth } from './chat-thread.ts';

describe('chatThreadSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = chatThreadSet(theme, icons.get('check') as Icon);
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const messages = (design: FrameNode) =>
    ((design.children[0] as FrameNode).children[0] as FrameNode).children as FrameNode[];

  test('a message is at most 78% of the log', () => {
    expect(messageTextWidth(528, 16, 1)).toBeCloseTo(377.84, 2);
  });

  test('the event centred; theirs left on top paper with a line; yours right on raised paper', () => {
    const [event, theirs, mine] = messages(find('conversation')) as [
      FrameNode,
      FrameNode,
      FrameNode,
    ];
    expect(event.alignSelf).toBe('center');
    expect(theirs).toMatchObject({ alignSelf: 'start', fill: { token: 'color.surface-top' } });
    expect(theirs.stroke?.paint.token).toBe('color.line');
    expect(mine).toMatchObject({ alignSelf: 'end', fill: { token: 'color.surface-raised' } });
    const who = (theirs.children[0] as FrameNode).children[0] as TextNode;
    expect(who.style).toMatchObject({ weight: 800 });
    expect(who.style.lineHeight).toBeCloseTo(19 / 16, 5);
  });

  test('writing in soft words; a failure in a wine line, why, and Send again; new messages pinned at the foot', () => {
    const writing = messages(find('writing')).at(-1) as FrameNode;
    expect((writing.children[1] as TextNode).style.color.token).toBe('color.text-soft');
    const failed = messages(find('failed')).at(-1) as FrameNode;
    expect(failed.stroke).toMatchObject({ width: { value: 2 }, paint: { token: 'color.error' } });
    expect((failed.children[2] as TextNode).style.color.token).toBe('color.error');
    const link = find('new-messages').children[1] as FrameNode;
    expect(link.pinBottom).toBe(true);
    expect((link.children[0] as FrameNode).shadows?.[0]?.token).toBe('shadow.lift');
  });

  test('the reference', () => {
    expect(chatThreadComponent.reference('chat-thread', ['failed'])).toContain(
      'data-status="failed"',
    );
    expect(chatThreadComponent.reference('chat-thread', ['writing'])).toContain(
      'data-status="writing"',
    );
    expect(chatThreadComponent.reference('chat-thread', ['new-messages'])).toContain('class="new');
  });
});
