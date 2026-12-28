import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { kbdComponent, kbdSet } from './kbd.ts';

describe('kbdSet', async () => {
  const { theme } = await feitioFixture();
  const set = kbdSet(theme);
  const [slash, esc] = set.variants.map((v) => v.design as FrameNode) as [FrameNode, FrameNode];

  test('top paper, a soft line, a thicker bottom edge pinned inside', () => {
    expect(esc).toMatchObject({
      fill: { token: 'color.surface-top' },
      stroke: { paint: { token: 'color.text-soft' }, align: 'outer' },
      clip: true,
    });
    expect(esc.children[1]).toMatchObject({ pinBottom: true, fill: { token: 'color.text-soft' } });
    expect(esc.layout?.padding.map((p) => p.value)).toEqual([1, 8, 2, 8]);
    expect((esc.children[0] as TextNode).style.size).toBe(17);
  });

  test('a single character is fixed at the least width, 1.6em less the line', () => {
    expect(slash).toMatchObject({ h: 'fix', width: 30, minW: 30 });
    expect(esc.h).toBe('auto');
    expect(kbdComponent.reference('kbd', ['slash'])).toBe(
      '<kbd class="feitio-kbd" data-ref>/</kbd>',
    );
  });
});
