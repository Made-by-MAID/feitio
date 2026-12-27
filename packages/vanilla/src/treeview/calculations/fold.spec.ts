import { expect, test } from 'bun:test';
import { foldQuery, foldText } from './fold.ts';

test('a text folds to lower case without accents, each letter knowing where it came from', () => {
  expect(foldText('Publicação')).toEqual({
    folded: 'publicacao',
    from: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  });
});

test('a capital with a dot above folds to a plain i', () => {
  expect(foldText('İx')).toEqual({ folded: 'ix', from: [0, 1] });
});

test('a letter outside the basic plane counts as its two code units', () => {
  expect(foldText('😀a').from).toEqual([0, 2]);
});

test('a query is trimmed and folded', () => {
  expect(foldQuery('  LinkedÍn ')).toBe('linkedin');
});
