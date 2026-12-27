import {
  COMBOBOX_WORDS,
  type ComboboxChangeDetail,
  type ComboboxOption,
  type ComboboxSearchDetail,
  type ComboboxWords,
  toOptions,
} from '@feitio/vanilla/combobox/source';
import { type ReactElement, useRef, useState } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { useElementEvent } from './actions/use-element-event.ts';
import { wireCombobox } from './actions/wire.ts';
import { Icon } from './Icon.tsx';

export type { ComboboxOption, ComboboxWords };

export interface ComboboxProps {
  id: string;
  /** The list's name; in the filter look, the visible name before the value. */
  label: string;
  /** The options (the first list, with onSearch). */
  options: (string | ComboboxOption)[];
  /** The value picked at first (an option's value). */
  value?: string;
  /** The form field's name: a hidden input carries the value. */
  name?: string;
  placeholder?: string;
  look?: 'filter';
  /** How many options show at once. */
  max?: number;
  words?: Partial<ComboboxWords>;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  sprite?: string;
  /** A pick: its value and its text. */
  onChange?: (value: string, text: string) => void;
  /** The search, for a list too long to come whole: what was typed, and the options found. */
  onSearch?: (query: string) => Promise<ComboboxOption[]> | ComboboxOption[];
}

/**
 * Combobox: one pick from a long list, found by typing; the matching part in heavy type, at most
 * `max` at a time. Arrows move, Enter picks, Esc keeps what was there. `look="filter"` is the filter
 * row's button ("Fonte: Todos"). The value is where it starts: the behavior keeps the pick, and says
 * it through onChange.
 */
export function Combobox({
  id,
  label,
  options,
  value,
  name,
  placeholder,
  look,
  max = 8,
  words,
  disabled,
  invalid,
  describedBy,
  sprite,
  onChange,
  onSearch,
}: ComboboxProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useElementBehavior(ref, 'combobox', wireCombobox);
  useElementEvent<ComboboxChangeDetail>(ref, 'feitio-combobox-change', (detail) =>
    onChange?.(detail.value, detail.text),
  );
  useElementEvent<ComboboxSearchDetail>(ref, 'feitio-combobox-search', (detail) => {
    if (!onSearch) return;
    Promise.resolve(onSearch(detail.query)).then(detail.done, () => detail.done([]));
  });
  // Where it starts: the behavior keeps the pick; an asynchronous list, its options too.
  const [start] = useState({ value, options });
  const said = { ...COMBOBOX_WORDS, ...words };
  const filter = look === 'filter';
  const listed = toOptions(onSearch ? start.options : options);
  const all = [...(filter ? [{ value: '', text: said.all }] : []), ...listed];
  const chosen = all.find((o) => o.value === (start.value ?? (filter ? '' : undefined)));
  return (
    <div
      className="feitio-combobox"
      ref={ref}
      data-look={look}
      data-max={max}
      data-nothing={said.nothing}
      data-more={said.more}
      data-busy={said.busy}
      data-async={onSearch ? '' : undefined}
    >
      <span className="box">
        {filter ? <label htmlFor={id}>{label}:</label> : <Icon name="search" sprite={sprite} />}
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded="false"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          defaultValue={chosen?.text ?? ''}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={invalid ? 'true' : undefined}
          aria-describedby={describedBy}
        />
        {filter && <Icon name="chevron-down" sprite={sprite} />}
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
              data-chosen={o === chosen ? '' : undefined}
            >
              {o.text}
            </div>
          ))}
        </div>
        <p className="note" role="status" />
      </div>
      {name && <input type="hidden" name={name} value={chosen?.value ?? ''} />}
    </div>
  );
}
