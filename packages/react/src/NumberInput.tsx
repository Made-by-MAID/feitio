import { formatNumber } from '@feitio/vanilla/forms/source';
import { type ReactElement, useRef } from 'react';
import { useFeitioEvent } from './actions/use-feitio-event.ts';
import { usePageBehavior } from './actions/use-page-behavior.ts';
import { wireForms } from './actions/wire.ts';

export interface NumberInputProps {
  id: string;
  /** The name of the hidden input that carries the plain value in a form. */
  name?: string;
  value?: number;
  /** How many digits after the comma it shows and takes; 0 (whole numbers) by default. */
  decimals?: number;
  min?: number;
  max?: number;
  /** A unit before the number, like "R$". */
  prefix?: string;
  /** A unit after the number, like "%" or "por 100 palavras". */
  suffix?: string;
  /** The width it is meant for, in characters, as a TextInput's: 2, 4 (default), 10 or 20. */
  width?: 2 | 4 | 10 | 20;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  /** The person left the field: the number it holds, or null when it holds none it takes. */
  onChange?: (value: number | null) => void;
}

/**
 * NumberInput: a number the Brazilian way ("1.250,00"), its digits on the right, the unit beside it.
 * No arrows; leaving the field writes the number back in shape, or marks it invalid.
 */
export function NumberInput({
  id,
  name,
  value,
  decimals = 0,
  min,
  max,
  prefix,
  suffix,
  width = 4,
  invalid,
  describedBy,
  disabled,
  required,
  placeholder,
  onChange,
}: NumberInputProps): ReactElement {
  usePageBehavior('feitioForms', wireForms);
  const ref = useRef<HTMLSpanElement>(null);
  useFeitioEvent<{ value: number | null }>(
    ref,
    'feitio-change',
    onChange && ((d) => onChange(d.value)),
  );
  const text = value === undefined ? '' : formatNumber(value, decimals);
  const plain = value === undefined ? '' : value.toFixed(decimals);
  const described =
    [describedBy, prefix && `${id}-prefix`, suffix && `${id}-suffix`].filter(Boolean).join(' ') ||
    undefined;
  return (
    <span className="feitio-number" ref={ref} data-value={plain}>
      {prefix && (
        <span className="unit" id={`${id}-prefix`}>
          {prefix}
        </span>
      )}
      <input
        className="feitio-input"
        id={id}
        type="text"
        inputMode={decimals > 0 ? 'decimal' : 'numeric'}
        autoComplete="off"
        defaultValue={text}
        placeholder={placeholder}
        data-width={width}
        data-decimals={decimals}
        data-min={min}
        data-max={max}
        data-invalid={invalid ? '' : undefined}
        aria-invalid={invalid ? 'true' : undefined}
        aria-describedby={described}
        disabled={disabled}
        required={required}
      />
      {suffix && (
        <span className="unit" id={`${id}-suffix`}>
          {suffix}
        </span>
      )}
      {name && <input type="hidden" name={name} defaultValue={plain} />}
    </span>
  );
}
