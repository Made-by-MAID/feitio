import { expect, test } from 'bun:test';
import type { Note } from '../data/markdown-editor.ts';
import { linkRange, matchingNotes, noteLink, typedLink } from './link-picker.ts';

const NOTES: Note[] = [
  { name: 'publicacao-automatica-no-linkedin', path: 'tasks/publicacao-automatica-no-linkedin.md' },
  { name: 'publish-linkedin-post', path: 'skills/career/publish-linkedin-post/SKILL.md' },
  { name: 'rules', path: 'career/linkedin/posts/rules.md' },
];

test('a link is being typed from "[[" until a break or a bracket', () => {
  expect(typedLink('Ver também [[publ')).toEqual({ start: 11, query: 'publ' });
  expect(typedLink('[[')).toEqual({ start: 0, query: '' });
  expect(typedLink('[[a]] e')).toBeUndefined();
  expect(typedLink('[[a\nb')).toBeUndefined();
  expect(typedLink('no link')).toBeUndefined();
});

test('notes match by name or by path, accents and case ignored', () => {
  expect(matchingNotes(NOTES, 'publ').map((n) => n.name)).toEqual([
    'publicacao-automatica-no-linkedin',
    'publish-linkedin-post',
  ]);
  expect(matchingNotes(NOTES, 'CAREER').map((n) => n.name)).toEqual([
    'publish-linkedin-post',
    'rules',
  ]);
  expect(matchingNotes(NOTES, '', 2)).toHaveLength(2);
  expect(matchingNotes(NOTES, 'publicação')).toHaveLength(1);
});

test('the link is relative to the note being written', () => {
  expect(noteLink(NOTES[2] as Note, 'tasks/fluxo.md')).toBe(
    '[rules](../career/linkedin/posts/rules.md)',
  );
  expect(noteLink({ name: 'a [b]', path: 'my notes/a (1).md' })).toBe(
    '[a \\[b\\]](my%20notes/a%20%281%29.md)',
  );
});

test('the typed text, and the "]]" after the caret, become the link', () => {
  expect(linkRange('Ver [[pu e', 4, 8)).toEqual([4, 8]);
  expect(linkRange('Ver [[pu]] e', 4, 8)).toEqual([4, 10]);
});
