import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { numberInputComponent, numberInputSet } from './number-input.ts';

describe('numberInputSet', async () => {
  const { theme } = await feitioFixture();
  const set = numberInputSet(theme);
  const find = (props: string) =>
    set.variants.find((v) => v.props.join() === props)?.design as FrameNode;

  test('every unit and state; the number at the end of its box', () => {
    expect(set.variants).toHaveLength(18);
    const box = find('none,filled').children[0] as FrameNode;
    expect(box.layout?.justify).toBe('end');
  });

  test('a unit before or after, small and soft, space-2 away', () => {
    const money = find('prefix,filled');
    expect(money.layout?.gap.token).toBe('space.2');
    expect((money.children[0] as TextNode).text).toBe('$');
    expect((find('suffix,error').children[1] as TextNode).style.color.token).toBe(
      'color.text-soft',
    );
    expect(numberInputComponent.reference('number-input', ['suffix', 'empty'])).toContain(
      'placeholder="15"',
    );
  });
});
