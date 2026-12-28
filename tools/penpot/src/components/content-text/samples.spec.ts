import { describe, expect, test } from 'bun:test';
import { balanceColumns, columnsThatFit, columnWidth, placeholderMarkup } from './samples.ts';

describe('the layout samples', () => {
  test('columns that fit: at least one, capped by max', () => {
    expect(columnsThatFit(720, 240, 24)).toBe(2);
    expect(columnsThatFit(100, 240, 24)).toBe(1);
    expect(columnsThatFit(720, 160, 24, 3)).toBe(3);
    expect(columnWidth(720, 3, 40)).toBe(213.33);
  });

  test('balanced columns: the least height that holds everything, filled in order', () => {
    expect(balanceColumns([96, 48, 72, 120, 48, 88, 64], 24, 2)).toEqual([
      [0, 1, 2],
      [3, 4, 5, 6],
    ]);
    expect(balanceColumns([], 24, 2)).toEqual([[]]);
  });

  test('a placeholder as HTML: its size, its number', () => {
    expect(placeholderMarkup({ key: 'a', width: 64, height: 32 })).toContain('inline-size: 64px');
    expect(placeholderMarkup({ key: 'a', height: 32, label: '1' })).toContain(
      'text-soft)">1</div>',
    );
  });
});
