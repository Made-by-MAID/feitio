import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { textComponent, textSet } from './text.ts';

describe('textSet', async () => {
  const { theme } = await feitioFixture();
  const set = textSet(theme);

  test('reading text in the body typography; at its widest, the reading measure', () => {
    const [column, measure] = set.variants.map((v) => v.design as FrameNode) as [
      FrameNode,
      FrameNode,
    ];
    expect((column.children[0] as TextNode).style.typography).toBe('typography.body');
    expect(column.width).toBe(400);
    expect(measure.width).toBe(theme.num('measure.reading').value);
  });

  test('the HTML carries feitio-text, wider than its measure so the CSS caps it', () => {
    expect(textComponent.reference('text', ['measure'])).toContain('width: 100vw');
    expect(textComponent.reference('text', ['column'])).toContain('class="feitio-text"');
  });
});
