import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { headingComponent, headingSet } from './heading.ts';

describe('headingSet', async () => {
  const { theme } = await feitioFixture();
  const set = headingSet(theme);

  test('levels 1 to 4, each in its typography (h4 looks like h3), in ink', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual(['1', '2', '3', '4']);
    const styles = set.variants.map((v) => ((v.design as FrameNode).children[0] as TextNode).style);
    expect(styles.map((s) => s.typography)).toEqual([
      'typography.h1',
      'typography.h2',
      'typography.h3',
      'typography.h3',
    ]);
    expect(styles[0]?.color.token).toBe('color.text');
  });

  test('the HTML is the bare heading element', () => {
    expect(headingComponent.reference('heading', ['3'])).toContain('<h3 data-ref');
  });
});
