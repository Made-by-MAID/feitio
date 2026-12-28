import { describe, expect, test } from 'bun:test';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { tabListComponent, tabSet } from './tab-list.ts';
import { references, testKit, variant } from './test-kit.ts';

describe('Tab', async () => {
  const kit = await testKit();
  const set = tabSet(kit.theme);

  test('four states, with a count or not', () => {
    expect(set.properties).toEqual(['State', 'Count']);
    expect(set.variants).toHaveLength(8);
  });

  test('hover inks the word over a thin stroke in the line colour; current, the thick ink stroke', () => {
    const hover = variant(set, 'hover', 'no');
    expect((hover.children[0] as TextNode).style.color.token).toBe('color.text');
    expect(hover.children.at(-1)).toMatchObject({ height: 2, fill: { token: 'color.line' } });
    expect(variant(set, 'current', 'yes').children.at(-1)).toMatchObject({
      height: 3,
      fill: { token: 'color.text' },
    });
    expect((variant(set, 'rest', 'no').children.at(-1) as FrameNode).fill).toBeUndefined();
  });

  test('focus: the ring inside the tab', () => {
    expect(variant(set, 'focus', 'no').stroke).toMatchObject({ align: 'inner' });
  });

  test('the reference marks each state as the CSS does', () => {
    const html = references(tabListComponent, kit).join('\n');
    expect(html).toContain('class="ref-hover"');
    expect(html).toContain('calc(var(--feitio-focus-width) * -1)');
  });
});
