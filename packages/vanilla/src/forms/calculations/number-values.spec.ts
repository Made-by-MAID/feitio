import { expect, test } from 'bun:test';
import { formatNumber, keepCode, numberFits, parseNumber } from './number-values.ts';

test('a typed number is read the Brazilian way', () => {
  expect(parseNumber('3')).toBe(3);
  expect(parseNumber('1.250,00')).toBe(1250);
  expect(parseNumber('1250,5')).toBe(1250.5);
  expect(parseNumber(' 2,0 ')).toBe(2);
  expect(parseNumber('1.250')).toBe(1250);
  expect(parseNumber('-12,5')).toBe(-12.5);
  expect(parseNumber('1 250')).toBe(1250);
  expect(parseNumber('three')).toBeUndefined();
  expect(parseNumber('')).toBeUndefined();
  expect(parseNumber('12.5')).toBeUndefined();
  expect(parseNumber('1,2,3')).toBeUndefined();
});

test('a number is shown with dots for thousands and its decimals after a comma', () => {
  expect(formatNumber(3)).toBe('3');
  expect(formatNumber(1250, 2)).toBe('1.250,00');
  expect(formatNumber(1234567.891, 2)).toBe('1.234.567,89');
  expect(formatNumber(2, 1)).toBe('2,0');
  expect(formatNumber(-1250.5, 1)).toBe('-1.250,5');
  expect(formatNumber(-0.001, 1)).toBe('0,0');
});

test('a number fits its decimals and its limits', () => {
  expect(numberFits(3, 0, 1, 5)).toBe(true);
  expect(numberFits(3.5, 0)).toBe(false);
  expect(numberFits(6, 0, 1, 5)).toBe(false);
  expect(numberFits(0, 0, 1, 5)).toBe(false);
  expect(numberFits(1250.5, 2)).toBe(true);
});

test('a one-time code keeps what it takes, up to its length', () => {
  expect(keepCode('481 902', 6)).toBe('481902');
  expect(keepCode('4819021234', 6)).toBe('481902');
  expect(keepCode('a1b2', 6)).toBe('12');
  expect(keepCode('a1-b2', 6, 'text')).toBe('A1B2');
});
