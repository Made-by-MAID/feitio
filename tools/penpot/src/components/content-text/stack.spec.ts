import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { stackComponent, stackSet } from './stack.ts';

describe('stackSet', async () => {
  const { theme } = await feitioFixture();
  const set = stackSet(theme);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('every gap of the scale, bound to its token; stretched blocks fill the width', () => {
    expect(set.variants.map((v) => v.design.layout?.gap.token)).toContain('space.7');
    expect((find('1', 'stretch').children[0] as FrameNode).h).toBe('fill');
  });

  test('at the start or centred, the blocks keep their widths', () => {
    expect(find('4', 'center').layout?.align).toBe('center');
    expect((find('4', 'start').children[0] as FrameNode).width).toBe(160);
    expect(stackComponent.reference('stack', ['4', 'center'])).toContain('data-align="center"');
  });
});
