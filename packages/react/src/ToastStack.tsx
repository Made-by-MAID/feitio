import type { ReactElement, ReactNode } from 'react';

export interface ToastStackProps {
  /** The region's name, for a screen reader. */
  label?: string;
  /** The Toasts. */
  children?: ReactNode;
}

/**
 * ToastStack: where Toasts arrive, at the top right of the content, below the header. One per page,
 * mounted from the start so a screen reader hears each toast that comes in, politely. Up to three in
 * sight, the newest on top; a fourth pushes the oldest out.
 */
export function ToastStack({ label = 'Alertas', children }: ToastStackProps): ReactElement {
  return (
    <div className="feitio-toasts" role="status" aria-live="polite" aria-label={label}>
      {children}
    </div>
  );
}
