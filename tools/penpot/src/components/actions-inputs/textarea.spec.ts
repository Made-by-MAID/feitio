import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { textareaComponent, textareaSet } from './textarea.ts';

describe('textareaSet', async () => {
  const { theme } = await feitioFixture();
  const set = textareaSet(theme);
  const find = (props: string) =>
    set.variants.find((v) => v.props.join() === props)?.design as FrameNode;

  test('three rows of the reading line, space-2 above and below', () => {
    const area = find('none,filled').children[0] as FrameNode;
    expect(area.height).toBeCloseTo(3 * 32 + 16);
    expect(area.layout?.padding[0]?.token).toBe('space.2');
  });

  test('the counter at the end; past the limit, bold and in wine', () => {
    expect((find('count,filled').children[1] as TextNode).alignSelf).toBe('end');
    const over = find('over,error').children[1] as TextNode;
    expect(over.style.color.token).toBe('color.error');
    expect(textareaComponent.reference('textarea', ['over', 'error'])).toContain('data-over');
  });
});
