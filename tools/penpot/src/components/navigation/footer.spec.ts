import { describe, expect, test } from 'bun:test';
import type { TextNode } from '../../modules/design/data/node.ts';
import { footerComponent, footerSet } from './footer.ts';
import { child, references, testKit, variant } from './test-kit.ts';

describe('Footer', async () => {
  const kit = await testKit();
  const set = footerSet(kit.theme);

  test('a hairline on top; wide on one line, narrow in a column; a hovered link in ink', () => {
    const wide = variant(set, 'wide', 'rest');
    expect(wide.children[0]).toMatchObject({ height: 1, fill: { token: 'color.line' } });
    expect(child(wide, 'inner').layout?.justify).toBe('space-between');
    expect(child(variant(set, 'narrow', 'rest'), 'inner').layout?.dir).toBe('column');
    const link = child(variant(set, 'wide', 'hover'), 'link-1') as unknown as TextNode;
    expect(link.style).toMatchObject({ underline: true, color: { token: 'color.text' } });
    expect((child(wide, 'name') as unknown as TextNode).style.weight).toBe(800);
    expect(references(footerComponent, kit)[1]).toContain('color: var(--feitio-color-text)');
  });
});
