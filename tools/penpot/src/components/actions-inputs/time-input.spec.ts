import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { timeInputComponent, timeInputSet } from './time-input.ts';

describe('timeInputSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = timeInputSet(theme, icons.get('close') as Icon);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('24 and 12 hours, each empty, filled, focused and wrong', () => {
    expect(set.properties).toEqual(['Cycle', 'State']);
    expect(set.variants).toHaveLength(8);
  });

  test('one box with the ink line, the hour, the colon and the minute, 2ch each', () => {
    const box = find('24', 'filled');
    expect(box).toMatchObject({
      minH: 42,
      stroke: { align: 'outer', paint: { token: 'color.text' } },
    });
    expect(box.children.map((c) => c.key)).toEqual(['hour', 'colon', 'minute']);
    expect(box.children[0]).toMatchObject({ width: 21 });
    expect(box.layout?.padding[1].token).toBe('space.3');
  });

  test('12 hours: the AM/PM button on a hairline, the box closer at its end', () => {
    const box = find('12', 'filled');
    const period = box.children[3] as FrameNode;
    expect(period.stroke?.paint.token).toBe('color.line');
    expect(period.margin).toEqual([1, 1, 1, 9]);
    expect(box.layout?.padding[1].token).toBe('space.2');
  });

  test('focus: the ring around the box and the hour washed in the accent; error: the minute and the line in red', () => {
    const focus = find('24', 'focus');
    expect(focus.halo?.paint.token).toBe('color.surface');
    expect((focus.children[0] as FrameNode).fill?.value.opacity).toBe(0.18);
    const error = find('24', 'error');
    const box = error.children[0] as FrameNode;
    expect(box.stroke?.paint.token).toBe('color.error');
    const minute = (box.children[2] as FrameNode).children[0] as TextNode;
    expect(minute.style).toMatchObject({ underline: true, color: { token: 'color.error' } });
    expect(find('24', 'empty').children[0]).toMatchObject({ children: [] });
  });

  test('the HTML: the 12-hour button, the invalid minute in a Field', () => {
    expect(timeInputComponent.reference('time-input', ['12', 'filled'])).toContain(
      'class="period">PM',
    );
    expect(timeInputComponent.reference('time-input', ['24', 'error'])).toContain(
      'aria-invalid="true"',
    );
    expect(timeInputComponent.reference('time-input', [])).toContain('value="21"');
  });
});
