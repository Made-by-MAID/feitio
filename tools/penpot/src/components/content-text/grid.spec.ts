import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { gridComponent, gridSet } from './grid.ts';

describe('gridSet', async () => {
  const { theme } = await feitioFixture();
  const set = gridSet(theme);
  function widths(...props: string[]) {
    const design = set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;
    return design.children.map((c) => (c as FrameNode).width);
  }

  test('as many columns as fit at the least width, sharing the width', () => {
    expect(widths('4', 'narrow')[0]).toBe(162);
    expect(widths('4', 'regular')[0]).toBe(348);
    expect(widths('6', 'regular')).toHaveLength(6);
    expect(gridComponent.reference('grid', ['4', 'wide'])).toContain('data-min="wide"');
    expect(gridComponent.reference('grid', ['4', 'regular'])).not.toContain('data-min');
  });
});
