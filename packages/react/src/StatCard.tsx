import type { ReactElement } from 'react';
import { ProgressBar } from './ProgressBar.tsx';
import { Skeleton } from './Skeleton.tsx';

export interface StatCardProps {
  /** What the number counts: "Posts este mês". */
  label: string;
  /** The number, already written as it is read (no invented decimals). */
  value?: string | number;
  /** What the number is out of, beside it: "de 8". */
  of?: string;
  /** The change, in words with its unit: "2 a mais que novembro". */
  change?: string;
  /** Whether the change is clearly better or worse: moss or wine. */
  trend?: 'better' | 'worse';
  /** A goal: the bar under the number. */
  goal?: { value: number; max: number; label?: string };
  /** The page behind the number: the whole card becomes the link. */
  href?: string;
  loading?: boolean;
  loadingLabel?: string;
}

/** StatCard: one number that matters, with what it is compared to; a link when a page is behind it. */
export function StatCard({
  label,
  value,
  of,
  change,
  trend,
  goal,
  href,
  loading = false,
  loadingLabel = 'Carregando…',
}: StatCardProps): ReactElement {
  if (loading)
    return (
      <div className="feitio-stat" data-state="loading">
        <Skeleton lines={3} label={loadingLabel} />
      </div>
    );
  const Tag = href ? 'a' : 'div';
  return (
    <Tag className="feitio-stat" href={href}>
      <span className="label">{label}</span>
      <span className="value">
        {value}
        {of && <span className="of"> {of}</span>}
      </span>
      {change && (
        <span className="change" data-trend={trend}>
          {change}
        </span>
      )}
      {goal && (
        <ProgressBar
          label={
            goal.label ??
            [label, value, of].filter((part) => part !== undefined && part !== '').join(' ')
          }
          value={goal.value}
          max={goal.max}
          hideLabel
        />
      )}
    </Tag>
  );
}
