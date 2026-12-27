import { expect, test } from 'bun:test';
import { isTypeAheadKey, type KeyRow, treeKey, typeAhead } from './tree-keys.ts';

// tasks/ (open) > done/ (closed), README.md; career/ (closed)
const ROWS: KeyRow[] = [
  { level: 1, folder: true, open: true },
  { level: 2, folder: true, open: false },
  { level: 2, folder: false, open: false },
  { level: 1, folder: true, open: false },
];

test('up and down move one row, and stop at the ends', () => {
  expect(treeKey('ArrowDown', ROWS, 0)).toEqual({ focus: 1 });
  expect(treeKey('ArrowDown', ROWS, 3)).toBeUndefined();
  expect(treeKey('ArrowUp', ROWS, 2)).toEqual({ focus: 1 });
  expect(treeKey('ArrowUp', ROWS, 0)).toBeUndefined();
});

test('Home and End go to the first and the last row', () => {
  expect(treeKey('Home', ROWS, 2)).toEqual({ focus: 0 });
  expect(treeKey('End', ROWS, 0)).toEqual({ focus: 3 });
});

test('right opens a closed folder, enters an open one, and does nothing on a file', () => {
  expect(treeKey('ArrowRight', ROWS, 1)).toEqual({ toggle: 1, open: true });
  expect(treeKey('ArrowRight', ROWS, 0)).toEqual({ focus: 1 });
  expect(treeKey('ArrowRight', ROWS, 2)).toBeUndefined();
  // An open folder with nothing in it: nowhere to go.
  expect(treeKey('ArrowRight', [{ level: 1, folder: true, open: true }], 0)).toBeUndefined();
});

test('left closes an open folder, else goes up to the folder it is in', () => {
  expect(treeKey('ArrowLeft', ROWS, 0)).toEqual({ toggle: 0, open: false });
  expect(treeKey('ArrowLeft', ROWS, 2)).toEqual({ focus: 0 });
  expect(treeKey('ArrowLeft', ROWS, 1)).toEqual({ focus: 0 });
  expect(treeKey('ArrowLeft', ROWS, 3)).toBeUndefined();
});

test('Enter opens or closes a folder and picks a file', () => {
  expect(treeKey('Enter', ROWS, 0)).toEqual({ toggle: 0, open: false });
  expect(treeKey('Enter', ROWS, 1)).toEqual({ toggle: 1, open: true });
  expect(treeKey('Enter', ROWS, 2)).toEqual({ activate: 2 });
});

test('other keys, or a row that is not there, do nothing', () => {
  expect(treeKey('Tab', ROWS, 0)).toBeUndefined();
  expect(treeKey('ArrowDown', ROWS, 9)).toBeUndefined();
});

const NAMES = ['tasks/', 'done/', 'README.md', 'Résumé.md', 'rules.md'];

test('one letter goes to the next name that starts with it, around the end', () => {
  expect(typeAhead(NAMES, 2, 'r')).toBe(3);
  expect(typeAhead(NAMES, 4, 'r')).toBe(2);
  expect(typeAhead(NAMES, 0, 'd')).toBe(1);
});

test('more letters start at the row in focus, folded', () => {
  expect(typeAhead(NAMES, 3, 'res')).toBe(3);
  expect(typeAhead(NAMES, 2, 'ru')).toBe(4);
});

test('nothing matching, nothing typed or no rows: -1', () => {
  expect(typeAhead(NAMES, 0, 'z')).toBe(-1);
  expect(typeAhead(NAMES, 0, ' ')).toBe(-1);
  expect(typeAhead([], 0, 'a')).toBe(-1);
});

test('a key types ahead when it is one character with no modifier and not a space', () => {
  const plain = { ctrlKey: false, altKey: false, metaKey: false };
  expect(isTypeAheadKey({ key: 'a', ...plain })).toBe(true);
  expect(isTypeAheadKey({ key: ' ', ...plain })).toBe(false);
  expect(isTypeAheadKey({ key: 'ArrowDown', ...plain })).toBe(false);
  expect(isTypeAheadKey({ key: 'a', ...plain, ctrlKey: true })).toBe(false);
  expect(isTypeAheadKey({ key: 'a', ...plain, altKey: true })).toBe(false);
  expect(isTypeAheadKey({ key: 'a', ...plain, metaKey: true })).toBe(false);
});
