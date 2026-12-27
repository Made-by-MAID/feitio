import { expect, test } from 'bun:test';
import {
  fillWords,
  matchRange,
  nextOptionIndex,
  searchText,
  toOptions,
  visibleOptions,
} from './combobox-search.ts';

test('search text ignores case and accents', () => {
  expect(searchText('Ação Rápida')).toBe('acao rapida');
  expect(searchText('ÉTÉ')).toBe('ete');
});

test('the match is found in the original text, accents and case included', () => {
  expect(matchRange('Hacker News', 'hack')).toEqual([0, 4]);
  expect(matchRange('The Hacker Bulletin', 'HACKER')).toEqual([4, 10]);
  expect(matchRange('Ação rápida', 'acao')).toEqual([0, 4]);
  expect(matchRange('Uma ação', 'acao')).toEqual([4, 8]);
  expect(matchRange('Hacker News', '  news ')).toEqual([7, 11]);
  expect(matchRange('Hacker News', 'lobster')).toBeUndefined();
  expect(matchRange('Hacker News', '   ')).toBeUndefined();
});

test('every option shows when nothing is typed, up to the most at a time', () => {
  const texts = ['a', 'b', 'c', 'd'];
  expect(visibleOptions(texts, '', 8)).toEqual({ shown: [0, 1, 2, 3], more: 0 });
  expect(visibleOptions(texts, '', 2)).toEqual({ shown: [0, 1], more: 2 });
});

test('typing keeps only what matches, and says how many more match than show', () => {
  const texts = ['Hacker News', 'Hacker News · Show HN', 'Lobsters', 'The Hacker Bulletin'];
  expect(visibleOptions(texts, 'hacker', 8)).toEqual({ shown: [0, 1, 3], more: 0 });
  expect(visibleOptions(texts, 'hacker', 2)).toEqual({ shown: [0, 1], more: 1 });
  expect(visibleOptions(texts, 'lobsterz', 8)).toEqual({ shown: [], more: 0 });
});

test('options left out (already picked) never show', () => {
  expect(visibleOptions(['#tdd', '#testing', '#tech'], '#t', 8, [false, true, false])).toEqual({
    shown: [0, 2],
    more: 0,
  });
});

test('the arrows move through the options and wrap around', () => {
  expect(nextOptionIndex('ArrowDown', -1, 3)).toBe(0);
  expect(nextOptionIndex('ArrowDown', 2, 3)).toBe(0);
  expect(nextOptionIndex('ArrowUp', 0, 3)).toBe(2);
  expect(nextOptionIndex('ArrowUp', -1, 3)).toBe(2);
  expect(nextOptionIndex('ArrowUp', 2, 3)).toBe(1);
  expect(nextOptionIndex('ArrowDown', 0, 0)).toBeUndefined();
  expect(nextOptionIndex('Enter', 0, 3)).toBeUndefined();
});

test('words fill their blanks, and leave unknown ones as they are', () => {
  expect(fillWords('{item}, {n} de {total}', { item: 'Words', n: 2, total: 3 })).toBe(
    'Words, 2 de 3',
  );
  expect(fillWords('{n} and {n}', { n: 1 })).toBe('1 and 1');
  expect(fillWords('{other}', {})).toBe('{other}');
});

test('options in plain words become a value and a text alike', () => {
  expect(toOptions(['a', { value: 'b', text: 'Bee' }])).toEqual([
    { value: 'a', text: 'a' },
    { value: 'b', text: 'Bee' },
  ]);
});
