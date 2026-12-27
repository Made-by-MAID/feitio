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

export type { ReorderChangeDetail, ReorderWords };

export interface ReorderableChecklistItem {
  id: string;
  text: string;
  checked?: boolean;
}

export interface ReorderableChecklistProps {
  id: string;
  /** The list's name, for screen readers ("Colunas da tabela"). */
  label: string;
  /** Every item, in the order it starts in. */
  items: ReorderableChecklistItem[];
  /** The form field's name: each checkbox carries its item's id. */
  name?: string;
  words?: Partial<ReorderWords>;
  sprite?: string;
  /** The order and what is checked, after each change. */
  onChange?: (change: ReorderChangeDetail) => void;
}

/**
 * ReorderableChecklist: check what shows and drag it into order (the columns of a table). The handle
 * is a button: Space picks the row up, the arrows move it, Space puts it down, Esc undoes; each move
 * is said. The items are where it starts: the behavior keeps the order, and says it through onChange.
 */
export function ReorderableChecklist({
  id,
  label,
  items,
  name,
  words,
  sprite,
  onChange,
}: ReorderableChecklistProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useElementBehavior(ref, 'reorder', wireReorder);
  useElementEvent<ReorderChangeDetail>(ref, 'feitio-reorder-change', (detail) =>
    onChange?.(detail),
  );
  // Where it starts: from then on the behavior moves the rows, so new items never render over them.
  const [start] = useState(items);
  const said = { ...REORDER_WORDS, ...words };
  return (
    <div
      className="feitio-reorder"
      id={id}
      ref={ref}
      data-grabbed={said.grabbed}
      data-moved={said.moved}
      data-dropped={said.dropped}
      data-cancelled={said.cancelled}
    >
      <ul aria-label={label}>
        {start.map((item) => (
          <li key={item.id} data-id={item.id}>
            <button type="button" className="handle" aria-describedby={`${id}-help`}>
              <Icon name="menu" sprite={sprite} />
              <span className="feitio-visually-hidden">
                {fillWords(said.handle, { item: item.text })}
              </span>
            </button>
            <label className="feitio-choice">
              <input type="checkbox" name={name} value={item.id} defaultChecked={item.checked} />
              {item.text}
            </label>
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
