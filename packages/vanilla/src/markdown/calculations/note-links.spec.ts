import { expect, test } from 'bun:test';
import type { Note } from '../data/markdown-editor.ts';
import { brokenLinks, codeRanges, findLinks, linkedNote } from './note-links.ts';

const NOTES: Note[] = [
  { name: 'publicacao-automatica-no-linkedin', path: 'tasks/publicacao-automatica-no-linkedin.md' },
  { name: 'rules', path: 'career/linkedin/posts/rules.md' },
  { name: 'Read me', path: 'tasks/read me.md' },
];

test('wiki links: the target alone, or with words on either side', () => {
  const source = 'Ver [[rules|career/linkedin/posts/rules.md]] e [[publicacao]] e [[a.md|o a]].';
  expect(findLinks(source)).toEqual([
    { start: 4, end: 44, kind: 'wiki', target: 'career/linkedin/posts/rules.md', label: 'rules' },
    { start: 47, end: 61, kind: 'wiki', target: 'publicacao', label: 'publicacao' },
    { start: 64, end: 76, kind: 'wiki', target: 'a.md', label: 'o a' },
  ]);
});

test('Markdown links count only when they lead to a note', () => {
  const source =
    '[as regras](../career/rules.md "title") [web](https://x.com/a.md) ![pic](a.md) [part](#x) [b](b.md#top)';
  expect(findLinks(source).map((l) => [l.kind, l.target, l.label])).toEqual([
    ['markdown', '../career/rules.md', 'as regras'],
    ['markdown', 'b.md#top', 'b'],
  ]);
});

test('nothing inside code is a link', () => {
  const source = 'a `[[x]]` b\n```\n[[y]]\n```\n~~~\n[[z]]';
  expect(codeRanges(source)).toEqual([
    [12, 25],
    [26, 35],
    [2, 9],
  ]);
  expect(findLinks(source)).toEqual([]);
  expect(findLinks('```\n[[a]]\n```\n[[b]]').map((l) => l.target)).toEqual(['b']);
});

test('a link finds its note by path, by name, with or without .md', () => {
  const wiki = (target: string) => ({ start: 0, end: 1, kind: 'wiki' as const, target, label: '' });
  expect(linkedNote(wiki('publicacao-automatica-no-linkedin'), NOTES)?.path).toBe(
    'tasks/publicacao-automatica-no-linkedin.md',
  );
  expect(linkedNote(wiki('career/linkedin/posts/rules.md'), NOTES)?.name).toBe('rules');
  expect(linkedNote(wiki('Read me'), NOTES)?.name).toBe('Read me');
  expect(linkedNote(wiki('read me'), NOTES)).toBeDefined();
  expect(linkedNote(wiki('fluxo-antigo'), NOTES)).toBeUndefined();
  const md = (target: string) => ({
    start: 0,
    end: 1,
    kind: 'markdown' as const,
    target,
    label: '',
  });
  expect(linkedNote(md('../career/linkedin/posts/rules.md'), NOTES, 'tasks/fluxo.md')?.name).toBe(
    'rules',
  );
  expect(linkedNote(md('read%20me.md'), NOTES, 'tasks/fluxo.md')?.name).toBe('Read me');
  expect(linkedNote(md('read%E0.md'), NOTES, 'tasks/fluxo.md')).toBeUndefined();
  expect(linkedNote(md('rules.md'), NOTES, 'tasks/fluxo.md')).toBeUndefined();
});

test('the broken links, and none when the page gives no notes', () => {
  const source = 'Ver também [[fluxo-antigo]]\ne [[publicacao-automatica-no-linkedin]].';
  expect(brokenLinks(source, NOTES).map((l) => l.target)).toEqual(['fluxo-antigo']);
  expect(brokenLinks(source, [])).toEqual([]);
});
