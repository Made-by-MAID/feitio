import type { ReactElement, ReactNode } from 'react';

export interface StatusDotProps {
  tone: 'ok' | 'warn' | 'error' | 'off';
  /** It breathes slowly while something runs (still under reduced motion). */
  pulse?: boolean;
  /** The word of the state: always there. */
  children?: ReactNode;
}

/** StatusDot: a live state (a service, a run), always with its word. */
export function StatusDot({ tone, pulse = false, children }: StatusDotProps): ReactElement {
  return (
    <span className="feitio-status-dot" data-tone={tone} data-pulse={pulse ? '' : undefined}>
      <span className="lamp" aria-hidden="true" />
      {children}
    </span>
  );
}
