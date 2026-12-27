import {
  COMBOBOX_WORDS,
  type ComboboxChangeDetail,
  type ComboboxOption,
  type ComboboxWords,
  fillWords,
  toOptions,
} from '@feitio/vanilla/combobox/source';
import { type ReactElement, useRef, useState } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { useElementEvent } from './actions/use-element-event.ts';
import { wireCombobox } from './actions/wire.ts';
import { Icon } from './Icon.tsx';

export interface MultiSelectorProps {
  id: string;
  /** The list's name, and the name of the list of picks. */
  label: string;
  options: (string | ComboboxOption)[];
  /** The values picked at first, in order. */
  value?: string[];
  /** The form field's name: each pick carries a hidden input. */
  name?: string;
  placeholder?: string;
  /** The most it takes. */
  limit?: number;
  /** How many options show at once. */
  max?: number;
  words?: Partial<ComboboxWords>;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  sprite?: string;
  /** Every value picked after a pick or a removal, in order. */
  onChange?: (values: string[]) => void;
}

/**
 * MultiSelector: several picks from a long list, as tags inside the field, each with its remove
 * button; Backspace in the empty field removes the last, and the list stays open between picks. The
 * props are where it starts (a new key starts it over): the behavior keeps the picks, and says them
 * through onChange.
 */
export function MultiSelector({
  id,
  label,
  options,
  value = [],
  name,
  placeholder,
  limit,
  max = 8,
  words,
  disabled,
  invalid,
  describedBy,
  sprite,
  onChange,
}: MultiSelectorProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useElementBehavior(ref, 'combobox', wireCombobox);
  useElementEvent<ComboboxChangeDetail>(ref, 'feitio-combobox-change', (detail) =>
    onChange?.(detail.values ?? []),
  );
  // Where it starts: from then on the behavior owns the tags, so a new value never renders over them.
  const [start] = useState(value);
  const said = { ...COMBOBOX_WORDS, ...words };
  const all = toOptions(options);
  const picked = start.flatMap((v) => all.filter((o) => o.value === v));
  const full = limit !== undefined && picked.length >= limit;
  return (
    <div
      className="feitio-combobox"
      ref={ref}
      data-multiple=""
      data-limit={limit}
      data-max={max}
      data-nothing={said.nothing}
      data-more={said.more}
      data-busy={said.busy}
      data-remove={said.remove}
      data-full={said.full}
      data-name={name}
    >
      <span className="box">
        <ul className="picks" aria-label={label}>
          {picked.map((o) => (
            <li key={o.value} data-value={o.value}>
              <span>{o.text}</span>
              <button
                type="button"
                aria-label={fillWords(said.remove, { item: o.text })}
                disabled={disabled}
              >
                <Icon name="close" sprite={sprite} />
              </button>
              {name && <input type="hidden" name={name} value={o.value} />}
            </li>
          ))}
        </ul>
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded="false"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          defaultValue=""
          placeholder={picked.length ? undefined : placeholder}
          disabled={disabled}
          aria-invalid={invalid ? 'true' : undefined}
          aria-describedby={describedBy}
        />
      </span>
      <span className="model" hidden>
        <Icon name="close" sprite={sprite} />
      </span>
      <div className="pop" hidden>
        <div className="options" role="listbox" id={`${id}-list`} aria-label={label}>
          {all.map((o, i) => (
            <div
              key={o.value}
              role="option"
              tabIndex={-1}
              id={`${id}-${i}`}
              data-value={o.value}
              data-chosen={start.includes(o.value) ? '' : undefined}
            >
              {o.text}
            </div>
          ))}
        </div>
        <p className="note" role="status" />
      </div>
      {limit !== undefined && (
        <span className="limit" aria-live="polite">
          {full ? fillWords(said.full, { n: picked.length, max: limit }) : ''}
        </span>
      )}
    </div>
  );
}
