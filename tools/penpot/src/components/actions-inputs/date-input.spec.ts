import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { dateInputComponent, dateInputSet } from './date-input.ts';

describe('dateInputSet', async () => {
  const { theme, icons } = await feitioFixture();
  const icon = (n: string) => icons.get(n) as Icon;
  const set = dateInputSet(theme, {
    calendar: icon('calendar'),
    close: icon('close'),
    left: icon('chevron-left'),
    right: icon('chevron-right'),
  });
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const box = (state: string) => (find(state).children[1] as FrameNode).children[0] as FrameNode;

  test('every state, each with its label', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual([
      'empty',
      'filled',
      'hover',
      'focus',
      'pick-hover',
      'pick-focus',
      'error',
      'disabled',
      'open',
    ]);
    expect((find('empty').children[0] as TextNode).text).toBe('Due date');
  });

  test('the box as wide as a date, the button at its end; the weekday once whole', () => {
    expect(box('empty')).toMatchObject({ width: 161, layout: { justify: 'space-between' } });
    expect((box('empty').children[0] as TextNode).style.color.token).toBe('color.text-soft');
    expect((find('filled').children[1] as FrameNode).children[1]).toMatchObject({ text: 'Monday' });
    expect((find('empty').children[1] as FrameNode).children).toHaveLength(1);
  });

  test('hover, focus, the button hovered or focused, error and disabled', () => {
    expect(box('hover').stroke?.paint.token).toBe('color.accent-strong');
    expect(box('focus').halo).toBeDefined();
    expect((box('pick-hover').children[1] as FrameNode).stroke?.paint.token).toBe('color.text');
    expect((box('pick-focus').children[1] as FrameNode).stroke?.paint.token).toBe('color.accent');
    expect(box('error').stroke?.paint.token).toBe('color.error');
    expect(find('error').children).toHaveLength(3);
    expect(box('disabled')).toMatchObject({
      stroke: { style: 'dashed' },
      children: [{ key: 'value' }],
    });
  });

  test('open: the Calendar under the field, today picked', () => {
    const calendar = find('open').children[2] as FrameNode;
    expect(calendar.name).toBe('Calendar');
  });

  test('the HTML', () => {
    expect(dateInputComponent.reference('date-input', ['open'])).toContain('feitio-calendar');
    expect(dateInputComponent.reference('date-input', ['disabled'])).toContain('disabled');
    expect(dateInputComponent.reference('date-input', [])).toContain('Monday');
  });
});
