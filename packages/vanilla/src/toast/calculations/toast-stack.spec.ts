import { expect, test } from 'bun:test';
import { toastClosesByItself, toastsOverflow } from './toast-stack.ts';

test('every toast closes by itself but the error, which waits to be closed', () => {
  expect(toastClosesByItself('info', 8000)).toBe(true);
  expect(toastClosesByItself('ok', 8000)).toBe(true);
  expect(toastClosesByItself('warn', 8000)).toBe(true);
  expect(toastClosesByItself('error', 8000)).toBe(false);
  expect(toastClosesByItself('ok', 0)).toBe(false);
  expect(toastClosesByItself('ok', Number.NaN)).toBe(false);
});

test('past three in sight, the oldest ones leave', () => {
  expect(toastsOverflow([1, 2, 3], 3)).toEqual([]);
  expect(toastsOverflow([4, 1, 3, 2], 3)).toEqual([1]);
  expect(toastsOverflow([7, 5, 6, 2, 3], 3)).toEqual([2, 3]);
  expect(toastsOverflow([], 3)).toEqual([]);
});
