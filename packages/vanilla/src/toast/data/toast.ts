/** What the toast actions need from the page: passed in, so a test can hand in its own window. */
export type ToastHost = {
  readonly window: Window;
  /** The running clock of each timed toast, to stop it when it closes or arrives again. */
  readonly clocks: WeakMap<HTMLElement, () => void>;
  /** When each toast in sight arrived: a number that grows, the newest on top. */
  readonly arrivals: WeakMap<HTMLElement, number>;
  /** The last arrival given. */
  readonly last: { value: number };
};

/** At most this many toasts in sight: a fourth pushes the oldest out. */
export const TOASTS_IN_SIGHT = 3;

/** How long a toast waits by default before it goes, in milliseconds. */
export const TOAST_TIMEOUT_MS = 8000;

/** How long a leaving toast may take before it is hidden anyway (no animation with reduced motion). */
export const TOAST_LEAVE_FALLBACK_MS = 600;
