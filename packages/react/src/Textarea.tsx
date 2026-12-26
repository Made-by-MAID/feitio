import { limitCount } from '@feitio/vanilla/forms/source';
import type { ReactElement, TextareaHTMLAttributes } from 'react';
import { usePageBehavior } from './actions/use-page-behavior.ts';
import { wireForms } from './actions/wire.ts';
import { classNames } from './calculations/text.ts';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  invalid?: boolean;
  describedBy?: string;
  /** The most characters it should hold; shows the counter under the field. */
  limit?: number;
  /** The words after the number past the limit ("a mais" by default: "7 a mais"). */
  overLabel?: string;
}

/**
 * Textarea: longer text, over several lines. With a limit, a counter under it says "N / limit"; past the
 * limit it never cuts the text: it says how many are too many and marks the field invalid.
 */
export function Textarea({
  invalid,
  describedBy,
  limit,
  overLabel = 'a mais',
  className,
  id,
  ...rest
}: TextareaProps): ReactElement {
  usePageBehavior('feitioForms', wireForms);
  const count = limit
    ? limitCount(String(rest.value ?? rest.defaultValue ?? ''), limit, overLabel)
    : undefined;
  const countId = `${id}-count`;
  const described = [describedBy, count && countId].filter(Boolean).join(' ') || undefined;
  return (
    <>
      <textarea
        {...rest}
        id={id}
        className={classNames('feitio-textarea', className)}
        aria-invalid={invalid || count?.over ? 'true' : undefined}
        aria-describedby={described}
        data-limit={limit}
        data-over-label={limit ? overLabel : undefined}
        data-invalid={limit && invalid ? '' : undefined}
      />
      {count && (
        <span
          className="feitio-textarea-count"
          id={countId}
          aria-live="polite"
          data-over={count.over ? '' : undefined}
        >
          {count.text}
        </span>
      )}
    </>
  );
}
