import { expect, test } from 'bun:test';
import { nextTool, shortcutTool } from './tool-state.ts';

test('the arrows go round the tools, Home and End go to the ends', () => {
  expect(nextTool('ArrowRight', 0, 4)).toBe(1);
  expect(nextTool('ArrowRight', 3, 4)).toBe(0);
  expect(nextTool('ArrowLeft', 0, 4)).toBe(3);
  expect(nextTool('ArrowLeft', 2, 4)).toBe(1);
  expect(nextTool('Home', 2, 4)).toBe(0);
  expect(nextTool('End', 0, 4)).toBe(3);
  expect(nextTool('Enter', 0, 4)).toBeUndefined();
  expect(nextTool('ArrowRight', -1, 0)).toBeUndefined();
});

test('Ctrl or Cmd with B, I or K run a tool; Alt or no modifier does not', () => {
  const key = { ctrlKey: false, metaKey: false, altKey: false };
  expect(shortcutTool({ ...key, key: 'b', ctrlKey: true })).toBe('bold');
  expect(shortcutTool({ ...key, key: 'I', metaKey: true })).toBe('italic');
  expect(shortcutTool({ ...key, key: 'k', ctrlKey: true })).toBe('link');
  expect(shortcutTool({ ...key, key: 'u', ctrlKey: true })).toBeUndefined();
  expect(shortcutTool({ ...key, key: 'b' })).toBeUndefined();
  expect(shortcutTool({ ...key, key: 'b', ctrlKey: true, altKey: true })).toBeUndefined();
});
