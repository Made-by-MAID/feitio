import type { ReactElement } from 'react';
import { Icon } from './Icon.tsx';

export interface SelectProps {
  id: string;
  options: string[];
  value?: string;
  /** A first, empty option, like "Choose…"; in the filter look, "All". */
  empty?: string;
  /** The filter look: the filter's name, shown before the value. */
  filter?: string;
  /** How many each option has, by option; the empty option's under "". */
  counts?: Record<string, number>;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  name?: string;
  sprite?: string;
  onChange?: (value: string) => void;
}

/** An option's count, as its data-n says it. */
function countOf(counts: Record<string, number> | undefined, option: string): string | undefined {
  return counts?.[option] === undefined ? undefined : String(counts[option]);
}

/**
 * Select: one option out of a long list, closed until opened. With `filter` (the filter's name) it
 * takes the filter look: the name and the value in one box, "All" (`empty`) when nothing is chosen.
 */
export function Select({
  id,
  options,
  value,
  empty: emptyWord,
  filter,
  counts,
  disabled,
  invalid,
  describedBy,
  name,
  sprite,
  onChange,
}: SelectProps): ReactElement {
  const empty = emptyWord ?? (filter !== undefined ? 'Todos' : undefined);
  return (
    <span className="feitio-select" data-look={filter !== undefined ? 'filter' : undefined}>
      {filter !== undefined && <label htmlFor={id}>{filter}:</label>}
      <select
        id={id}
        name={name}
        disabled={disabled}
        aria-invalid={invalid ? 'true' : undefined}
        aria-describedby={describedBy}
        defaultValue={value}
        onChange={onChange && ((event) => onChange(event.target.value))}
      >
        {empty && (
          <option value="" data-n={countOf(counts, '')}>
            {empty}
          </option>
        )}
        {options.map((o) => (
          <option key={o} data-n={countOf(counts, o)}>
            {o}
          </option>
        ))}
      </select>
      <Icon name="chevron-down" sprite={sprite} />
    </span>
  );
}
