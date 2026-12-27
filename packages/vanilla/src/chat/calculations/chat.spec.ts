import { expect, test } from 'bun:test';
import { canSend, draftKey, nearEnd, sendKey } from './chat.ts';

test('at the end, give or take a little: new messages may follow; above it, they may not', () => {
  expect(nearEnd({ scrollTop: 600, clientHeight: 400, scrollHeight: 1000 })).toBe(true);
  expect(nearEnd({ scrollTop: 580, clientHeight: 400, scrollHeight: 1000 })).toBe(true);
  expect(nearEnd({ scrollTop: 500, clientHeight: 400, scrollHeight: 1000 })).toBe(false);
  expect(nearEnd({ scrollTop: 500, clientHeight: 400, scrollHeight: 1000 }, 100)).toBe(true);
  expect(nearEnd({ scrollTop: 0, clientHeight: 400, scrollHeight: 300 })).toBe(true);
});

test('Enter sends; Shift+Enter and an IME composition do not', () => {
  expect(sendKey({ key: 'Enter', shiftKey: false })).toBe(true);
  expect(sendKey({ key: 'Enter', shiftKey: true })).toBe(false);
  expect(sendKey({ key: 'Enter', shiftKey: false, isComposing: true })).toBe(false);
  expect(sendKey({ key: 'a', shiftKey: false })).toBe(false);
});

test('only words are worth sending, and each composer keeps its own draft', () => {
  expect(canSend(' \n ')).toBe(false);
  expect(canSend(' ok ')).toBe(true);
  expect(draftKey('maid')).toBe('feitio-chat-draft:maid');
});
