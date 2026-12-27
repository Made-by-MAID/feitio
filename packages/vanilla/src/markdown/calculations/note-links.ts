import type { Note, NoteLink } from '../data/markdown-editor.ts';
import { fileOf, resolvePath, withoutMd } from './note-paths.ts';

const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const WIKI = /\[\[([^[\]\n]+?)\]\]/g;
const MARKDOWN = /(?<!!)\[([^\]\n]*)\]\(([^()\s]+)(?:\s+"[^"\n]*")?\)/g;
const CODE_SPAN = /`[^`\n]*`/g;

/** The ranges of the source that are code (fenced blocks and `spans`): no link is read inside. */
export function codeRanges(source: string): [number, number][] {
  const ranges: [number, number][] = [];
  let at = 0;
  let open: { start: number; fence: string } | undefined;
  for (const line of source.split('\n')) {
    const fence = FENCE.exec(line)?.[1];
    if (open && fence && fence[0] === open.fence[0] && fence.length >= open.fence.length) {
      ranges.push([open.start, at + line.length]);
      open = undefined;
    } else if (!open && fence) open = { start: at, fence };
    at += line.length + 1;
  }
  if (open) ranges.push([open.start, source.length]);
  for (const span of source.matchAll(CODE_SPAN)) {
    const start = span.index ?? 0;
    if (!ranges.some(([a, b]) => start >= a && start < b))
      ranges.push([start, start + span[0].length]);
  }
  return ranges;
}

/** Whether a Markdown link's address points to a note: no scheme, not a part of this page, a .md. */
function isNoteAddress(address: string): boolean {
  const path = address.split(/[#?]/)[0] ?? '';
  return !/^[a-z][a-z0-9+.-]*:/i.test(address) && /\.md$/i.test(path);
}

/**
 * The links to notes in a Markdown source, in order: [[target]], [[words|target]] (or
 * [[target|words]]: the side with a "/" or a ".md" is the target) and [words](path.md). Nothing
 * inside code counts, and neither do pictures or links to the web.
 */
export function findLinks(source: string): NoteLink[] {
  const code = codeRanges(source);
  const inCode = (start: number): boolean => code.some(([a, b]) => start >= a && start < b);
  const links: NoteLink[] = [];
  for (const match of source.matchAll(WIKI)) {
    const start = match.index ?? 0;
    if (inCode(start)) continue;
    const [first = '', second] = (match[1] ?? '').split('|').map((part) => part.trim());
    const pathLike = second !== undefined && /\/|\.md$/i.test(second);
    const target = pathLike ? second : first;
    const label = second === undefined ? first : pathLike ? first : second;
    links.push({ start, end: start + match[0].length, kind: 'wiki', target, label });
  }
  for (const match of source.matchAll(MARKDOWN)) {
    const start = match.index ?? 0;
    const target = match[2] ?? '';
    if (inCode(start) || !isNoteAddress(target)) continue;
    links.push({
      start,
      end: start + match[0].length,
      kind: 'markdown',
      target,
      label: match[1] ?? '',
    });
  }
  return links.sort((a, b) => a.start - b.start);
}

/** A path as written in a link, its %20 and the like read back, and without its #part. */
function plainAddress(target: string): string {
  const path = target.split(/[#?]/)[0] ?? '';
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
}

/**
 * The note a link leads to, or undefined. A Markdown link resolves from the note at `from`; a wiki
 * link names a note by its name or its path, with or without ".md".
 */
export function linkedNote(link: NoteLink, notes: Note[], from = ''): Note | undefined {
  if (link.kind === 'markdown') {
    const path = resolvePath(from, plainAddress(link.target));
    return notes.find((note) => note.path === path);
  }
  const wanted = withoutMd(link.target);
  return notes.find(
    (note) =>
      withoutMd(note.path) === wanted ||
      withoutMd(note.name) === wanted ||
      withoutMd(fileOf(note.path)) === wanted,
  );
}

/**
 * The links that lead to no note. With no notes given, none: the editor cannot know, so it says
 * nothing.
 */
export function brokenLinks(source: string, notes: Note[], from = ''): NoteLink[] {
  if (!notes.length) return [];
  return findLinks(source).filter((link) => !linkedNote(link, notes, from));
}
