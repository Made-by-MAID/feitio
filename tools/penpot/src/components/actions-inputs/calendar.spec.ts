import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { calendarComponent, calendarSets, dayButton, monthOf } from './calendar.ts';

describe('Calendar', async () => {
  const { theme, icons } = await feitioFixture();
  const [month, day, arrow] = calendarSets(
    theme,
    icons.get('chevron-left') as Icon,
    icons.get('chevron-right') as Icon,
  ) as [ComponentSet, ComponentSet, ComponentSet];

  test('a month with a pick, a range and limits: five weeks of seven days', () => {
    expect(month.variants.map((v) => v.props[0])).toEqual(['single', 'range', 'limits']);
    const calendar = month.variants[0]?.design as FrameNode;
    expect(calendar).toMatchObject({
      shadows: [{ token: 'shadow.lift' }],
      fill: { token: 'color.surface-top' },
    });
    const weeks = (calendar.children[1] as FrameNode).children;
    expect(weeks).toHaveLength(6);
    expect((weeks[1] as FrameNode).children).toHaveLength(7);
  });

  test('the months: the range has its two ends and three days between; limits make days soft', () => {
    const range = monthOf('range').flat();
    expect(range.filter((d) => d.state === 'picked').map((d) => d.n)).toEqual([8, 12]);
    expect(range.filter((d) => d.state === 'between')).toHaveLength(3);
    expect(
      monthOf('limits')
        .flat()
        .filter((d) => d.state === 'disabled'),
    ).toHaveLength(7);
  });

  test('every state of a day: the pick in ink with heavy words, today a ring, between square on raised paper', () => {
    expect(day.variants).toHaveLength(8);
    const picked = dayButton(theme, { n: 17, state: 'picked' });
    expect(picked.fill?.token).toBe('color.text');
    expect((picked.children[0] as TextNode).style).toMatchObject({
      weight: 800,
      color: { token: 'color.surface' },
    });
    expect(dayButton(theme, { n: 28, state: 'today' }).stroke).toMatchObject({
      align: 'inner',
      paint: { token: 'color.text' },
    });
    const between = dayButton(theme, { n: 9, state: 'between' });
    expect(between).toMatchObject({ fill: { token: 'color.surface-raised' } });
    expect(between.radius).toBeUndefined();
    expect(dayButton(theme, { n: 3, state: 'focus' }).stroke).toMatchObject({
      width: { value: 3 },
      paint: { token: 'color.accent' },
    });
    expect(
      (dayButton(theme, { n: 1, state: 'disabled' }).children[0] as TextNode).style.color.token,
    ).toBe('color.text-soft');
  });

  test('the arrows: a line when hovered, the ring when focused', () => {
    const [rest, hover, focus] = arrow.variants.map((v) => v.design);
    expect(rest?.stroke).toBeUndefined();
    expect(hover?.stroke?.paint.token).toBe('color.text');
    expect(focus?.stroke?.paint.token).toBe('color.accent');
  });

  test('the HTML of each set', () => {
    expect(calendarComponent.reference('calendar', ['range'])).toContain('data-range="between"');
    expect(calendarComponent.reference('calendar-day', ['today'])).toContain('aria-current="date"');
    expect(calendarComponent.reference('calendar-day', [])).toContain('<button data-ref');
    expect(calendarComponent.reference('calendar-arrow', ['hover'])).toContain('border-color');
  });
});
