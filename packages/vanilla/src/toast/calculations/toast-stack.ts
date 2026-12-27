import type { NoticeStatus } from '../../notice/calculations/notice-timer.ts';

/**
 * Whether a toast goes away by itself: every one but the error, which stays until the person closes
 * it; and only with a time.
 */
export function toastClosesByItself(status: NoticeStatus, timeoutMs: number): boolean {
  return status !== 'error' && Number.isFinite(timeoutMs) && timeoutMs > 0;
}

/**
 * The toasts that leave so no more than `max` are in sight: given when each one in sight arrived (a
 * number that grows), the oldest past the limit, oldest first.
 */
export function toastsOverflow(arrivals: number[], max: number): number[] {
  const newestFirst = [...arrivals].sort((a, b) => b - a);
  return newestFirst.slice(max).sort((a, b) => a - b);
}
