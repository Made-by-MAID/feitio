import { expect, test } from 'bun:test';
import { fillCount, tableSelection } from './table-selection.ts';

test('nothing checked: no selection, nothing to offer', () => {
  expect(tableSelection([false, false, false], 48)).toEqual({
    count: 0,
    page: 'none',
    offerAll: false,
  });
  expect(tableSelection([], 0)).toEqual({ count: 0, page: 'none', offerAll: false });
});

test('some rows checked: the header box is half checked', () => {
  expect(tableSelection([true, false, true], 48)).toEqual({
    count: 2,
    page: 'some',
    offerAll: false,
  });
});

test('the whole page checked offers the rest, when there is a rest', () => {
  expect(tableSelection([true, true, true], 48)).toEqual({
    count: 3,
    page: 'all',
    offerAll: true,
  });
  expect(tableSelection([true, true, true], 3)).toEqual({
    count: 3,
    page: 'all',
    offerAll: false,
  });
  expect(tableSelection([true, true], undefined)).toEqual({
    count: 2,
    page: 'all',
    offerAll: false,
  });
});

test('the count goes into the words where {n} is', () => {
  expect(fillCount('{n} posts selected', 3)).toBe('3 posts selected');
  expect(fillCount('Select all {n}', 48)).toBe('Select all 48');
  expect(fillCount('Selected', 2)).toBe('Selected');
});
