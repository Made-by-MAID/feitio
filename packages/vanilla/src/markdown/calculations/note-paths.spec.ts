import { expect, test } from 'bun:test';
import {
  fileOf,
  folderOf,
  normalPath,
  relativePath,
  resolvePath,
  withoutMd,
} from './note-paths.ts';

test('a path has a folder and a file', () => {
  expect(folderOf('tasks/done/a.md')).toBe('tasks/done/');
  expect(folderOf('a.md')).toBe('');
  expect(fileOf('tasks/done/a.md')).toBe('a.md');
  expect(fileOf('a.md')).toBe('a.md');
});

test('a normal path has no dots and never climbs past the root', () => {
  expect(normalPath('tasks/./done/../a.md')).toBe('tasks/a.md');
  expect(normalPath('/tasks//a.md')).toBe('tasks/a.md');
  expect(normalPath('../a.md')).toBeUndefined();
});

test('a link resolves from its note’s folder, or from the root with a slash', () => {
  expect(resolvePath('tasks/fluxo.md', 'done/a.md')).toBe('tasks/done/a.md');
  expect(resolvePath('tasks/fluxo.md', '../career/rules.md')).toBe('career/rules.md');
  expect(resolvePath('tasks/fluxo.md', '/career/rules.md')).toBe('career/rules.md');
  expect(resolvePath('fluxo.md', '../a.md')).toBeUndefined();
});

test('the relative path climbs only as far as it must', () => {
  expect(relativePath('tasks/fluxo.md', 'tasks/b.md')).toBe('b.md');
  expect(relativePath('tasks/fluxo.md', 'career/linkedin/rules.md')).toBe(
    '../career/linkedin/rules.md',
  );
  expect(relativePath('career/linkedin/posts/a.md', 'career/rules.md')).toBe('../../rules.md');
  expect(relativePath('', 'tasks/b.md')).toBe('tasks/b.md');
  expect(relativePath('a.md', 'a/b.md')).toBe('a/b.md');
});

test('a name loses its .md', () => {
  expect(withoutMd('rules.md')).toBe('rules');
  expect(withoutMd('rules')).toBe('rules');
});
