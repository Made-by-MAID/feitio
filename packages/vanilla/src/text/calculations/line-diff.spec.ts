import { expect, test } from 'bun:test';
import { diffLines, foldLines } from './line-diff.ts';

const before = [
  'For eight months my AI agent lived on a cloud VM.',
  'b',
  'c',
  'd',
  'e',
  'Restarts in two seconds instead of forty.',
  'One machine I can see, hear and unplug.',
  'h',
  'i',
  'j',
  'k',
  'l',
  'm',
].join('\n');
const after = before.replace(
  'Restarts in two seconds instead of forty.',
  'Restarts in two seconds, where the VM took forty.',
);

test('a changed line is the old one removed, then the new one added, with their numbers', () => {
  const lines = diffLines(before, after);
  expect(lines[5]).toEqual({
    kind: 'removed',
    text: 'Restarts in two seconds instead of forty.',
    before: 6,
  });
  expect(lines[6]).toEqual({
    kind: 'added',
    text: 'Restarts in two seconds, where the VM took forty.',
    after: 6,
  });
  expect(lines[7]).toEqual({
    kind: 'same',
    text: 'One machine I can see, hear and unplug.',
    before: 7,
    after: 7,
  });
  expect(lines).toHaveLength(14);
});

test('lines that only left or only came in, and empty texts', () => {
  expect(diffLines('a\nb', 'b\nc')).toEqual([
    { kind: 'removed', text: 'a', before: 1 },
    { kind: 'same', text: 'b', before: 2, after: 1 },
    { kind: 'added', text: 'c', after: 2 },
  ]);
  expect(diffLines('', 'x\r\ny')).toEqual([
    { kind: 'added', text: 'x', after: 1 },
    { kind: 'added', text: 'y', after: 2 },
  ]);
  expect(diffLines('x', '')).toEqual([{ kind: 'removed', text: 'x', before: 1 }]);
});

test('unchanged lines far from a change fold, with context lines around it', () => {
  const parts = foldLines(diffLines(before, after), 1);
  expect(parts.map((p) => (p.kind === 'fold' ? `fold ${p.lines.length}` : p.kind))).toEqual([
    'fold 4',
    'same',
    'removed',
    'added',
    'same',
    'fold 6',
  ]);
});

test('a single line is never folded, and texts with no change fold nothing', () => {
  const parts = foldLines(diffLines('a\nb\nc\nd', 'a\nb\nc\nD'), 2);
  expect(parts.map((p) => p.kind)).toEqual(['same', 'same', 'same', 'removed', 'added']);
  expect(foldLines(diffLines('a\nb\nc', 'a\nb\nc'), 0).map((p) => p.kind)).toEqual([
    'same',
    'same',
    'same',
  ]);
});
