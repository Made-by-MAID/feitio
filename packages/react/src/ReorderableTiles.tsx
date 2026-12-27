import {
  fillWords,
  REORDER_WORDS,
  type ReorderChangeDetail,
  type ReorderWords,
} from '@feitio/vanilla/reorder/source';
import { type ReactElement, useRef, useState } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { useElementEvent } from './actions/use-element-event.ts';
import { wireReorder } from './actions/wire.ts';
import { Icon } from './Icon.tsx';

export interface ReorderableTile {
  id: string;
  text: string;
  hidden?: boolean;
}

export interface ReorderableTilesProps {
  id: string;
  /** The set's name, for screen readers ("Filtros da lista"). */
  label: string;
  /** Every tile, in the order it starts in, hidden ones too. */
  items: ReorderableTile[];
  words?: Partial<ReorderWords>;
  sprite?: string;
  /** The order and what shows, after each change. */
  onChange?: (change: ReorderChangeDetail) => void;
}

/**
 * ReorderableTiles: the filters of a list as tiles, edited in place: drag to reorder, hide the ones
 * not used (a hidden tile stays, dashed). The same keyboard moves as ReorderableChecklist. The items
 * are where it starts: the behavior keeps the order, and says it through onChange.
 */
export function ReorderableTiles({
  id,
  label,
  items,
  words,
  sprite,
  onChange,
}: ReorderableTilesProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useElementBehavior(ref, 'reorder', wireReorder);
  useElementEvent<ReorderChangeDetail>(ref, 'feitio-reorder-change', (detail) =>
    onChange?.(detail),
  );
  const [start] = useState(items);
  const said = { ...REORDER_WORDS, ...words };
  return (
    <div
      className="feitio-reorder"
      id={id}
      ref={ref}
      data-layout="tiles"
      data-grabbed={said.grabbed}
      data-moved={said.moved}
      data-dropped={said.dropped}
      data-cancelled={said.cancelled}
      data-hide={said.hide}
      data-show={said.show}
    >
      <ul aria-label={label}>
        {start.map((item) => (
          <li key={item.id} data-id={item.id} data-hidden={item.hidden ? '' : undefined}>
            <button type="button" className="handle" aria-describedby={`${id}-help`}>
              <Icon name="menu" sprite={sprite} />
              <span className="feitio-visually-hidden">
                {fillWords(said.handle, { item: item.text })}
              </span>
            </button>
            <span className="name">{item.text}</span>
            <button type="button" className="feitio-button toggle" data-size="small">
              <span className="word">{item.hidden ? said.show : said.hide}</span>
              <span className="feitio-visually-hidden">{` ${item.text}`}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="feitio-visually-hidden" id={`${id}-help`}>
        {said.help}
      </p>
      <p className="feitio-visually-hidden" role="status" />
    </div>
  );
}
