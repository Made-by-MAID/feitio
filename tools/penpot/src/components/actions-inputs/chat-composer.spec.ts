import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { chatComposerComponent, chatComposerSet } from './chat-composer.ts';

describe('chatComposerSet', async () => {
  const { theme } = await feitioFixture();
  const set = chatComposerSet(theme);
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const send = (state: string) => (find(state).children[1] as FrameNode).children[1] as FrameNode;

  test('six states; the field two reading lines tall at least, in the reading face', () => {
    expect(set.variants).toHaveLength(6);
    const field = find('empty').children[0] as FrameNode;
    expect(field.minH).toBeCloseTo(51.2);
    expect((field.children[0] as TextNode).style).toMatchObject({
      size: 16,
      color: { token: 'color.text-soft' },
    });
  });

  test('Send: off while empty, orange once there are words, dashed while sending; the ring around all of it', () => {
    expect(send('empty').stroke?.style).toBe('dashed');
    expect(send('typed').fill?.token).toBe('color.accent');
    expect(send('sending')).toMatchObject({
      fill: { token: 'color.accent' },
      stroke: { style: 'dashed' },
    });
    expect(((find('sending').children[1] as FrameNode).children[0] as TextNode).text).toBe(
      'Sending…',
    );
    expect(find('focus').halo).toBeDefined();
  });

  test('off: bare paper with the hairline, the reason, and its action when there is one', () => {
    expect(find('off')).toMatchObject({ stroke: { paint: { token: 'color.line' } } });
    expect(find('off').fill).toBeUndefined();
    expect(find('off').children).toHaveLength(1);
    expect((find('off-action').children[1] as FrameNode).layout?.justify).toBe('end');
  });

  test('the HTML', () => {
    expect(chatComposerComponent.reference('chat-composer', ['off-action'])).toContain(
      'data-state="off"',
    );
    expect(chatComposerComponent.reference('chat-composer', ['off'])).not.toContain('class="row"');
    expect(chatComposerComponent.reference('chat-composer', ['sending'])).toContain(
      'aria-disabled',
    );
    expect(chatComposerComponent.reference('chat-composer', [])).toContain(' disabled>Send');
  });
});
