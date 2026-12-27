import {
  anchorOf,
  dayLabel,
  dayRows,
  dayState,
  fullDayLabel,
  inView,
  itemsOn,
  kindOf,
  rangeLabel,
  type ScheduleItem,
  type ScheduleKind,
  type ScheduleLabels,
  type ScheduleNavigateDetail,
  type ScheduleSlot,
  type ScheduleView,
  scheduleLabels,
  todayOf,
  visibleDays,
  weekdayNames,
  weeksOf,
} from '@feitio/vanilla/schedule/source';
import { type ReactElement, useEffect, useRef, useState } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { wireSchedule } from './actions/wire.ts';
import { Icon } from './Icon.tsx';
import { SegmentedControl } from './SegmentedControl.tsx';
import { Tag } from './Tag.tsx';

export type {
  ScheduleItem,
  ScheduleKind,
  ScheduleLabels,
  ScheduleNavigateDetail,
  ScheduleSlot,
  ScheduleTone,
  ScheduleView,
} from '@feitio/vanilla/schedule/source';

export interface ScheduleCalendarProps {
  id: string;
  /** The calendar's name, for screen readers ("Posts"). */
  label: string;
  /** The view it opens on; a new value moves it there. */
  view?: ScheduleView;
  /** A day in the range it opens on (today when left out); a new value moves it there. */
  date?: string;
  /** Today, as an ISO date; the person's own day when left out. */
  today?: string;
  items: ScheduleItem[];
  slots?: ScheduleSlot[];
  /** The kinds, in the legend's order. */
  kinds?: ScheduleKind[];
  /** What a day with nothing says in the weeks ("No posts"). */
  emptyText?: string;
  labels?: Partial<ScheduleLabels>;
  /** The language of the dates. */
  locale?: string;
  sprite?: string;
  /** Called before the calendar moves (a step, Back to today, the view); false keeps it where it is. */
  onNavigate?: (detail: ScheduleNavigateDetail) => boolean | undefined;
}

type DayAttributes = {
  'data-weekend'?: string;
  'data-past'?: string;
  'data-out'?: string;
  'aria-current'?: 'date';
};

/**
 * ScheduleCalendar: what is set in time, by two weeks or by month, weeks from Sunday. The items and the
 * slots are data; the calendar places them. It moves itself through time and between views, and tells
 * onNavigate first.
 */
export function ScheduleCalendar({
  id,
  label,
  view: initialView = 'weeks',
  date,
  today: givenToday,
  items,
  slots = [],
  kinds = [],
  emptyText,
  labels,
  locale = 'pt-BR',
  sprite,
  onNavigate,
}: ScheduleCalendarProps): ReactElement {
  const today = givenToday ?? todayOf(new Date());
  const [place, setPlace] = useState({
    view: initialView,
    anchor: anchorOf(initialView, date ?? today),
  });
  useEffect(() => {
    setPlace({ view: initialView, anchor: anchorOf(initialView, date ?? today) });
  }, [initialView, date, today]);
  const ref = useRef<HTMLDivElement>(null);
  const backHome = useRef(false);
  const notify = useRef(onNavigate);
  notify.current = onNavigate;
  useElementBehavior(ref, 'schedule', wireSchedule);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    function move(event: Event): void {
      const detail = (event as CustomEvent<ScheduleNavigateDetail>).detail;
      if (event.defaultPrevented || notify.current?.(detail) === false) return;
      backHome.current = detail.go === 'today';
      setPlace({ view: detail.view, anchor: detail.date });
    }
    element.addEventListener('feitio-schedule-navigate', move);
    return () => element.removeEventListener('feitio-schedule-navigate', move);
  }, []);
  useEffect(() => {
    // Back to today leaves with the click: the focus goes to Later, next to where it was.
    if (!backHome.current) return;
    backHome.current = false;
    ref.current?.querySelector<HTMLElement>('[data-go="later"]')?.focus();
  });

  const { view, anchor } = place;
  const words = scheduleLabels(labels);
  const weeks = weeksOf(visibleDays(view, anchor));
  const names = weekdayNames(locale);
  const range = rangeLabel(view, anchor, locale);
  function state(day: string): DayAttributes {
    const s = dayState(view, anchor, today, day);
    return {
      'data-weekend': s.weekend ? '' : undefined,
      'data-past': s.past ? '' : undefined,
      'data-out': s.out ? '' : undefined,
      'aria-current': s.today ? 'date' : undefined,
    };
  }
  function chip(item: ScheduleItem): ReactElement {
    const k = kindOf(item.kind, kinds);
    const title = [item.time, item.title].filter(Boolean).join(' ') + (k ? `, ${k.label}` : '');
    const inside = (
      <>
        {item.time && <span className="time">{item.time}</span>}
        <span className="title">{item.title}</span>
        {k && <span className="feitio-visually-hidden">{`, ${k.label}`}</span>}
      </>
    );
    return item.href ? (
      <a
        key={`${item.time}${item.title}`}
        className="chip"
        href={item.href}
        data-tone={k?.tone}
        title={title}
      >
        {inside}
      </a>
    ) : (
      <span key={`${item.time}${item.title}`} className="chip" data-tone={k?.tone} title={title}>
        {inside}
      </span>
    );
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a named group of controls and days, not a fieldset.
    <div
      className="feitio-schedule"
      id={id}
      role="group"
      aria-label={label}
      data-view={view}
      data-date={anchor}
      data-today={today}
      ref={ref}
    >
      <div className="tools">
        <SegmentedControl
          label={words.show}
          options={[words.weeks, words.month]}
          value={view === 'month' ? words.month : words.weeks}
        />
        <div className="nav">
          <button type="button" className="feitio-button" data-size="small" data-go="earlier">
            <Icon name="chevron-left" sprite={sprite} />
            {words.earlier}
          </button>
          <strong className="range" aria-live="polite">
            {range}
          </strong>
          <button type="button" className="feitio-button" data-size="small" data-go="later">
            {words.later}
            <Icon name="chevron-right" sprite={sprite} />
          </button>
          {!inView(view, anchor, today) && (
            <button type="button" className="feitio-button" data-size="small" data-go="today">
              {words.today}
            </button>
          )}
        </div>
        {kinds.length > 0 && (
          <ul className="legend">
            {kinds.map((k) => (
              <li key={k.id}>
                <span className="swatch" data-tone={k.tone} />
                {k.label}
              </li>
            ))}
          </ul>
        )}
      </div>
      {view === 'month' ? (
        <table className="month">
          <caption className="feitio-visually-hidden">{range}</caption>
          <thead>
            <tr>
              {names.map((n) => (
                <th scope="col" key={n}>
                  {n}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week[0]}>
                {week.map((day) => (
                  <td key={day} {...state(day)}>
                    <time dateTime={day}>
                      <span aria-hidden="true">{Number(day.slice(8))}</span>
                      <span className="feitio-visually-hidden">{fullDayLabel(day, locale)}</span>
                    </time>
                    {itemsOn(day, items).map(chip)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="weeks">
          {weeks.map((week) => (
            <ol
              className="week"
              key={week[0]}
              aria-label={`${dayLabel(week[0] ?? '', locale)} – ${dayLabel(week[6] ?? '', locale)}`}
            >
              {week.map((day, i) => {
                const rows = dayRows(day, slots, items);
                return (
                  <li className="day" key={day} {...state(day)}>
                    <p className="head">
                      <span>{names[i]}</span> <time dateTime={day}>{dayLabel(day, locale)}</time>
                    </p>
                    {rows.length > 0 ? (
                      <ul className="rows">
                        {rows.map((row) => (
                          <li
                            className="row"
                            key={row.time ?? 'none'}
                            data-slot={row.slot ? '' : undefined}
                          >
                            {row.time && <span className="time">{row.time}</span>}
                            {row.items.map((item) => {
                              const k = kindOf(item.kind, kinds);
                              return (
                                <div
                                  className="item"
                                  key={item.href ?? item.title}
                                  data-tone={k?.tone}
                                >
                                  {k && <Tag variant="plain">{k.label}</Tag>}
                                  {item.href ? (
                                    <a href={item.href}>{item.title}</a>
                                  ) : (
                                    <strong>{item.title}</strong>
                                  )}
                                  {item.note && <span className="note">{item.note}</span>}
                                </div>
                              );
                            })}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      emptyText && <p className="empty">{emptyText}</p>
                    )}
                  </li>
                );
              })}
            </ol>
          ))}
        </div>
      )}
    </div>
  );
}
