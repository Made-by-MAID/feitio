import { expect, test } from 'bun:test';
import type { ScheduleItem, ScheduleSlot } from '../data/schedule.ts';
import {
  dayRows,
  dayState,
  itemsOn,
  kindOf,
  SCHEDULE_LABELS,
  scheduleLabels,
} from './schedule-plan.ts';

const slots: ScheduleSlot[] = [
  { weekday: 1, time: '13:00' },
  { weekday: 1, time: '11:00' },
  { weekday: 3, time: '12:00' },
  { date: '2026-12-16', time: '16:00' },
];

const items: ScheduleItem[] = [
  { date: '2026-12-14', time: '11:00', title: 'Why I write the test first', kind: 'new' },
  { date: '2026-12-14', time: '18:00', title: 'Late', kind: 'sched' },
  { date: '2026-12-15', title: 'No time' },
  { date: '2026-12-14', time: '11:00', title: 'Two in a slot' },
];

test('a weekday takes its slots in the order given, each with the items at its time', () => {
  expect(dayRows('2026-12-14', slots, items)).toEqual([
    { time: '13:00', slot: true, items: [] },
    {
      time: '11:00',
      slot: true,
      items: [
        { date: '2026-12-14', time: '11:00', title: 'Why I write the test first', kind: 'new' },
        { date: '2026-12-14', time: '11:00', title: 'Two in a slot' },
      ],
    },
    {
      time: '18:00',
      slot: false,
      items: [{ date: '2026-12-14', time: '18:00', title: 'Late', kind: 'sched' }],
    },
  ]);
});

test('a slot can be on one date, and a repeated time shows once', () => {
  const rows = dayRows('2026-12-16', [...slots, { weekday: 3, time: '12:00' }], []);
  expect(rows.map((r) => r.time)).toEqual(['12:00', '16:00']);
});

test('a slot with no date and no weekday is on every day', () => {
  expect(dayRows('2026-12-13', [{ time: '09:00' }], [])).toEqual([
    { time: '09:00', slot: true, items: [] },
  ]);
});

test('an item with no time makes its own row; a day with nothing has no rows', () => {
  expect(dayRows('2026-12-15', slots, items)).toEqual([
    { time: undefined, slot: false, items: [{ date: '2026-12-15', title: 'No time' }] },
  ]);
  expect(dayRows('2026-12-13', slots, items)).toEqual([]);
});

test('the items of a day keep their order', () => {
  expect(itemsOn('2026-12-14', items).map((i) => i.title)).toEqual([
    'Why I write the test first',
    'Late',
    'Two in a slot',
  ]);
});

test('an item finds its kind, or none', () => {
  const kinds = [{ id: 'new', label: 'New', tone: 'ok' as const }];
  expect(kindOf('new', kinds)).toEqual({ id: 'new', label: 'New', tone: 'ok' });
  expect(kindOf('gone', kinds)).toBeUndefined();
  expect(kindOf(undefined, kinds)).toBeUndefined();
});

test('a day is past, today, of another month, or the weekend', () => {
  expect(dayState('weeks', '2026-12-13', '2026-12-16', '2026-12-14')).toEqual({
    past: true,
    today: false,
    out: false,
    weekend: false,
  });
  expect(dayState('month', '2026-12-01', '2026-12-16', '2026-12-16').today).toBe(true);
  expect(dayState('month', '2026-12-01', '2026-12-16', '2027-01-02')).toEqual({
    past: false,
    today: false,
    out: true,
    weekend: true,
  });
  expect(dayState('weeks', '2026-12-13', '2026-12-16', '2026-12-26').out).toBe(false);
});

test('the page’s words go over the defaults', () => {
  expect(scheduleLabels()).toEqual(SCHEDULE_LABELS);
  expect(scheduleLabels({ today: 'This week' })).toEqual({
    ...SCHEDULE_LABELS,
    today: 'This week',
  });
});
