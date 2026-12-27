import type {
  ScheduleItem,
  ScheduleKind,
  ScheduleLabels,
  ScheduleSlot,
  ScheduleView,
} from '../data/schedule.ts';
import { inView, isWeekend, weekdayOf } from './schedule-dates.ts';

/** A row of a day in the weeks: a time (a slot, or an item's own) and what sits in it. */
export interface ScheduleRow {
  time?: string;
  /** A slot the page gave: dashed while free. */
  slot: boolean;
  items: ScheduleItem[];
}

/** How a day looks: past days are lighter, today is ringed, the other month's days are soft. */
export interface ScheduleDayState {
  past: boolean;
  today: boolean;
  out: boolean;
  weekend: boolean;
}

/** The toolbar's words when the page gives none (Portuguese, like every Feitio default). */
export const SCHEDULE_LABELS: ScheduleLabels = {
  show: 'Mostrar',
  weeks: 'Duas semanas',
  month: 'Mês',
  earlier: 'Antes',
  later: 'Depois',
  today: 'Voltar para hoje',
};

/** The page's words over the defaults. */
export function scheduleLabels(labels: Partial<ScheduleLabels> = {}): ScheduleLabels {
  return { ...SCHEDULE_LABELS, ...labels };
}

function slotIsOn(slot: ScheduleSlot, day: string): boolean {
  if (slot.date !== undefined) return slot.date === day;
  if (slot.weekday !== undefined) return slot.weekday === weekdayOf(day);
  return true;
}

/** The items of a day, in the order given. */
export function itemsOn(day: string, items: readonly ScheduleItem[]): ScheduleItem[] {
  return items.filter((item) => item.date === day);
}

/**
 * The rows of a day: its slots in the order given (the best time first, one row per time), each with
 * the items set at its time; then the items at a time no slot has, a row per time, in their order.
 */
export function dayRows(
  day: string,
  slots: readonly ScheduleSlot[],
  items: readonly ScheduleItem[],
): ScheduleRow[] {
  const rows: ScheduleRow[] = [];
  for (const slot of slots)
    if (slotIsOn(slot, day) && !rows.some((r) => r.time === slot.time))
      rows.push({ time: slot.time, slot: true, items: [] });
  for (const item of itemsOn(day, items)) {
    const row = rows.find((r) => r.time === item.time);
    if (row) row.items.push(item);
    else rows.push({ time: item.time, slot: false, items: [item] });
  }
  return rows;
}

/** The kind an item names, if the page listed it. */
export function kindOf(
  id: string | undefined,
  kinds: readonly ScheduleKind[],
): ScheduleKind | undefined {
  return kinds.find((kind) => kind.id === id);
}

/** A day's look in a view, against today. */
export function dayState(
  view: ScheduleView,
  anchor: string,
  today: string,
  day: string,
): ScheduleDayState {
  return {
    past: day < today,
    today: day === today,
    out: view === 'month' && !inView(view, anchor, day),
    weekend: isWeekend(day),
  };
}
