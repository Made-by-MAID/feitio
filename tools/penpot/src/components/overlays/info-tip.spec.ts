import { describe, expect, test } from 'bun:test';
import type { PathNode, TextNode } from '../../modules/design/data/node.ts';
import { child, references, testKit, variant } from '../navigation/test-kit.ts';
import { infoTipBubbleSet, infoTipComponent, infoTipSet } from './info-tip.ts';

describe('InfoTip', async () => {
  const kit = await testKit();

  test('the "i": soft at rest, in ink when hovered or open, ringed on focus', () => {
    const set = infoTipSet(kit.theme);
    expect(variant(set, 'rest').stroke?.paint.token).toBe('color.text-soft');
    expect(variant(set, 'open').stroke?.paint.token).toBe('color.text');
    expect((variant(set, 'hover').children[0] as TextNode).style.color.token).toBe('color.text');
    expect(variant(set, 'focus').halo?.paint.token).toBe('color.accent');
  });

  test('the bubble: ink, the words in the page colour, the point toward the "i"', () => {
    const set = infoTipBubbleSet(kit.theme);
    const below = variant(set, 'below');
    expect((below.children[0] as PathNode).d.startsWith('M0 6')).toBe(true);
    expect(child(below, 'bubble').fill?.token).toBe('color.text');
    expect((variant(set, 'above').children[1] as PathNode).kind).toBe('path');
    const html = references(infoTipComponent, kit);
    expect(html[2]).toContain('data-open');
    expect(html.at(-1)).toContain('data-side="above"');
  });
});
