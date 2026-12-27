import { expect, test } from 'bun:test';
import { groupState } from './tree-state.ts';

test('a group is on when all of it is, off when none is, and mixed in between', () => {
  expect(groupState([true, true])).toBe('on');
  expect(groupState([false, false])).toBe('off');
  expect(groupState([true, false, true])).toBe('mixed');
});

test('an empty group is off', () => {
  expect(groupState([])).toBe('off');
});
