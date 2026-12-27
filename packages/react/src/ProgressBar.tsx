import { barShare, barWidth } from '@feitio/vanilla/status/source';
import type { ReactElement } from 'react';

export interface ProgressBarProps {
  /** The words of the bar: "3 de 5 textos escritos", "Fazendo a arte…", "Hacker News". */
  label: string;
  /** How much is done (or the number drawn); none: unknown, still going. */
  value?: number;
  /** The whole, 100 by default (1 for a similarity, the largest count for a list). */
  max?: number;
  /** The value as a person reads it ("0,81", "60%"): the number beside a value bar, and what a screen reader hears. */
  valueText?: string;
  /** value: a number drawn as a bar, with the number beside it (role meter). */
  variant?: 'value';
  tone?: 'ok' | 'warn' | 'error';
  size?: 'small';
  /** The words only for screen readers, when the text beside the bar already says them. */
  hideLabel?: boolean;
}

/**
 * ProgressBar: how much of something is done, always with its words. Without a value it is unknown and
 * a short piece goes back and forth. variant "value" draws a number, with the number beside it.
 */
export function ProgressBar({
  label,
  value,
  max = 100,
  valueText,
  variant,
  tone,
  size,
  hideLabel = false,
}: ProgressBarProps): ReactElement {
  const known = value !== undefined;
  const measured = variant === 'value' ? (value ?? 0) : value;
  const width = measured === undefined ? '25%' : barWidth(barShare(measured, max));
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: the role is progressbar or meter, and both take a label and values.
    <div
      className="feitio-progress"
      role={variant === 'value' ? 'meter' : 'progressbar'}
      aria-label={label}
      aria-valuemin={measured === undefined ? undefined : 0}
      aria-valuemax={measured === undefined ? undefined : max}
      aria-valuenow={measured}
      aria-valuetext={known ? valueText : undefined}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-state={measured === undefined ? 'unknown' : undefined}
    >
      {!hideLabel && <span className="label">{label}</span>}
      <span className="rail">
        <svg className="fill" aria-hidden="true" focusable="false">
          <rect height="100%" width={width} />
        </svg>
      </span>
      {variant === 'value' && <span className="number">{valueText ?? String(measured)}</span>}
    </div>
  );
}
