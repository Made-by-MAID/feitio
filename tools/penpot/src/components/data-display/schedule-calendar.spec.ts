import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import {
  addDays,
  dayLabel,
  dayWidths,
  monthWidths,
  rowsOf,
  scheduleCalendarComponent,
  scheduleCalendarSet,
} from './schedule-calendar.ts';

describe('scheduleCalendarSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = scheduleCalendarSet(theme, {
    check: icons.get('check') as Icon,
    left: icons.get('chevron-left') as Icon,
    right: icons.get('chevron-right') as Icon,
    all: icons,
  });
  const [weeks, month, narrow] = set.variants.map((v) => v.design) as [
    FrameNode,
    FrameNode,
    FrameNode,
  ];

  test('days, labels and rows', () => {
    expect(addDays('2026-12-31', 2)).toBe('2027-01-02');
    expect(dayLabel('2026-12-20')).toBe('Dec 20');
    expect(rowsOf('2026-12-29')).toEqual([{ time: '09:00', slot: true, items: [] }]);
    expect(rowsOf('2026-12-21')[0]).toMatchObject({ time: '18:00', slot: false });
    expect(rowsOf('2026-12-25')).toEqual([]);
    const w = dayWidths(1140, 8);
    expect(w.weekend / w.weekday).toBeCloseTo(0.55, 5);
    expect(5 * w.weekday + 2 * w.weekend + 48).toBeCloseTo(1140, 5);
    const m = monthWidths(1138);
    expect(5 * m.weekday + 2 * m.weekend).toBeCloseTo(1138, 5);
  });

  test('the toolbar: the view switch, the range between Earlier and Later, the legend', () => {
    const tools = weeks.children[0] as FrameNode;
    const bar = tools.children[0] as FrameNode;
    expect(bar.layout?.justify).toBe('space-between');
    expect(((bar.children[1] as FrameNode).children[1] as FrameNode).minW).toBe(176);
    expect((tools.children[1] as FrameNode).children).toHaveLength(3);
  });

  test('the weeks: weekends dashed, past days off the paper, today in ink, slots dashed, items lifted', () => {
    const [first] = (weeks.children[1] as FrameNode).children as FrameNode[];
    const days = (first as FrameNode).children as FrameNode[];
    expect(days[0]?.stroke?.style).toBe('dashed');
    expect(days[1]?.fill).toBeUndefined();
    expect(days[3]?.stroke?.paint.token).toBe('color.text');
    expect(days[3]?.fill?.token).toBe('color.surface-raised');
    const slot = ((days[4] as FrameNode).children[1] as FrameNode).children[0] as FrameNode;
    expect(slot.stroke?.style).toBe('dashed');
    const item = slot.children[1] as FrameNode;
    expect(item.shadows?.[0]?.token).toBe('shadow.lift');
    expect((item.children[0] as FrameNode).fill?.token).toBe('color.ok-surface');
    const done = (((days[1] as FrameNode).children[1] as FrameNode).children[0] as FrameNode)
      .children[1] as FrameNode;
    expect(done.stroke?.style).toBe('dashed');
    expect(done.shadows).toBeUndefined();
    expect(((days[5] as FrameNode).children[1] as TextNode).style.italic).toBe(true);
  });

  test('the month: a sheet in ink, the other months soft, today ringed, items as chips', () => {
    const sheet = month.children[1] as FrameNode;
    expect(sheet.stroke?.paint.token).toBe('color.text');
    const firstWeek = sheet.children[2] as FrameNode;
    expect((firstWeek.children[0] as FrameNode).fill?.token).toBe('color.surface');
    const todayWeek = sheet.children[8] as FrameNode;
    const wednesday = todayWeek.children[6] as FrameNode;
    expect((wednesday.children[0] as FrameNode).stroke?.paint.token).toBe('color.text');
    const thursday = todayWeek.children[8] as FrameNode;
    expect((thursday.children[1] as FrameNode).fill?.token).toBe('color.ok-surface');
  });

  test('on a phone the days stack, the nav under the switch', () => {
    expect(narrow.width).toBe(360);
    const week = (narrow.children[1] as FrameNode).children[0] as FrameNode;
    expect(week.layout?.dir).toBe('column');
    expect((week.children[0] as FrameNode).v).toBe('auto');
    expect(((narrow.children[0] as FrameNode).children[0] as FrameNode).layout?.dir).toBe('column');
  });

  test('the reference', () => {
    expect(scheduleCalendarComponent.reference('schedule-calendar', ['weeks', 'narrow'])).toContain(
      'width: 360px',
    );
    expect(scheduleCalendarComponent.reference('schedule-calendar', ['weeks'])).toContain(
      'data-slot',
    );
    expect(scheduleCalendarComponent.reference('schedule-calendar', ['month'])).toContain(
      'aria-current="date"',
    );
  });
});
