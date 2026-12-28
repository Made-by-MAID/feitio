import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { noticeSet } from './notice.ts';

describe('noticeSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = noticeSet(theme, icons);

  test('one notice per status, the icon a little lower, the text filling the rest', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual(['info', 'ok', 'warn', 'error']);
    const warn = set.variants[2]?.design as FrameNode;
    const [icon, words] = warn.children as [FrameNode, FrameNode];
    expect(icon).toMatchObject({ instanceOf: 'icon/warn', margin: [1.6, 0, 0, 0] });
    expect(words.h).toBe('fill');
    expect(warn).toMatchObject({
      width: 398,
      fill: { token: 'color.warn-surface' },
      stroke: { paint: { token: 'color.warn' } },
    });
    expect((set.variants[0] as { design: FrameNode }).design.fill?.token).toBe('color.surface-top');
  });
});
