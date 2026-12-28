import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { dateRangeInputComponent, dateRangeInputSet } from './date-range-input.ts';

describe('dateRangeInputSet', async () => {
  const { theme, icons } = await feitioFixture();
  const icon = (n: string) => icons.get(n) as Icon;
  const set = dateRangeInputSet(theme, {
    calendar: icon('calendar'),
    close: icon('close'),
    left: icon('chevron-left'),
    right: icon('chevron-right'),
  });
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const pair = (state: string) => find(state).children.find((c) => c.key === 'pair') as FrameNode;

  test('six states: two dates side by side, the count of days once both are in', () => {
    expect(set.variants).toHaveLength(6);
    expect(pair('filled').children.map((c) => c.key)).toEqual(['from', 'to', 'days']);
    expect(pair('empty').children).toHaveLength(2);
    expect(pair('filled').layout?.align).toBe('end');
  });

  test('the hint above, the order error under both, on "To"; the Calendar shows the range', () => {
    expect((find('hint').children[0] as TextNode).text).toBe('Any day in December');
    expect(find('error').children.at(-1)?.key).toBe('order-error');
    const to = (pair('error').children[1] as FrameNode).children[1] as FrameNode;
    expect((to.children[0] as FrameNode).stroke?.paint.token).toBe('color.error');
    expect(find('open').children.at(-1)?.name).toBe('Calendar');
  });

  test('the HTML', () => {
    expect(dateRangeInputComponent.reference('date-range-input', ['error'])).toContain(
      'order-error',
    );
    expect(dateRangeInputComponent.reference('date-range-input', ['hint'])).toContain(
      'feitio-hint',
    );
    expect(dateRangeInputComponent.reference('date-range-input', [])).toContain('5 days');
  });
});
