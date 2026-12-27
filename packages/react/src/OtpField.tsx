import { type ReactElement, useRef } from 'react';
import { useFeitioEvent } from './actions/use-feitio-event.ts';
import { usePageBehavior } from './actions/use-page-behavior.ts';
import { wireForms } from './actions/wire.ts';

export interface OtpFieldProps {
  id: string;
  name?: string;
  value?: string;
  /** How many characters: 6 by default. */
  length?: number;
  /** numeric (digits, the number keyboard) by default; text takes letters too. */
  kind?: 'numeric' | 'text';
  /** Sends the form when the last box is filled (true by default). */
  autoSubmit?: boolean;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
  required?: boolean;
  /** The last box was filled: the whole code. */
  onComplete?: (code: string) => void;
}

/**
 * OtpField: a one-time code, one box per character, and for a screen reader one field with one label.
 * Pasting fills every box; with the last one filled it says so and, in a form, sends it.
 */
export function OtpField({
  id,
  name,
  value = '',
  length = 6,
  kind = 'numeric',
  autoSubmit = true,
  invalid,
  describedBy,
  disabled,
  required,
  onComplete,
}: OtpFieldProps): ReactElement {
  usePageBehavior('feitioForms', wireForms);
  const ref = useRef<HTMLSpanElement>(null);
  useFeitioEvent<{ code: string }>(
    ref,
    'feitio-otp-complete',
    onComplete && ((d) => onComplete(d.code)),
  );
  const code = value.slice(0, length);
  const active = Math.min(code.length, length - 1);
  return (
    <span
      className="feitio-otp"
      ref={ref}
      data-length={length}
      data-auto-submit={autoSubmit ? '' : undefined}
    >
      <input
        id={id}
        name={name}
        type="text"
        inputMode={kind === 'numeric' ? 'numeric' : 'text'}
        autoComplete="one-time-code"
        autoCapitalize={kind === 'text' ? 'characters' : undefined}
        spellCheck={false}
        maxLength={length}
        defaultValue={code}
        aria-invalid={invalid ? 'true' : undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        required={required}
      />
      <span className="boxes" aria-hidden="true">
        {Array.from({ length }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a box is its position; the boxes never reorder.
          <span key={i} className="box" data-active={i === active ? '' : undefined}>
            {code[i] ?? ''}
          </span>
        ))}
      </span>
    </span>
  );
}
