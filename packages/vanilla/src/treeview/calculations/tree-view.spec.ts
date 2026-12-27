import { expect, test } from 'bun:test';
import type { TreeNode } from '../data/tree-node.ts';
import { nameParts, openIds, tabStop, treeView } from './tree-view.ts';

const MEMORY: TreeNode[] = [
  {
    id: 'tasks',
    name: 'tasks/',
    count: 101,
    children: [
      { id: 'done', name: 'done/', children: [{ id: 'old', name: 'old.md' }] },
      { id: 'readme', name: 'README.md', href: '/tasks/README.md' },
      { id: 'fluxo', name: 'fluxo-automatico-dos-posts-linkedin.md' },
    ],
  },
  {
    id: 'career',
    name: 'career/',
    children: [
      {
        id: 'linkedin',
        name: 'linkedin/',
        children: [
          { id: 'posts', name: 'posts/README.md' },
          { id: 'rules', name: 'rules.md' },
        ],
      },
      { id: 'cv', name: 'cv.md' },
    ],
  },
  { id: 'inbox', name: 'inbox/', children: [], open: true, empty: 'Nothing here.' },
];

test('a name with no query is one piece, unmarked', () => {
  expect(nameParts('README.md', '')).toEqual([{ text: 'README.md', mark: false }]);
  expect(nameParts('README.md', '   ')).toEqual([{ text: 'README.md', mark: false }]);
});

test('every match is marked, with no case and no accent, in the original letters', () => {
  expect(nameParts('Publicação na publicacao', 'CAÇÃO')).toEqual([
    { text: 'Publi', mark: false },
    { text: 'cação', mark: true },
    { text: ' na publi', mark: false },
    { text: 'cacao', mark: true },
  ]);
  expect(nameParts('linkedin/', 'linkedin/')).toEqual([{ text: 'linkedin/', mark: true }]);
});

test('the folders leading to the current item open; a folder says its count or counts its files', () => {
  const view = treeView(MEMORY, { current: 'fluxo' });
  expect(view.map((n) => [n.id, n.open, n.count])).toEqual([
    ['tasks', true, 101],
    ['career', false, 3],
    ['inbox', true, 0],
  ]);
  const tasks = view[0];
  expect(tasks?.children.map((n) => [n.id, n.level, n.folder, n.current])).toEqual([
    ['done', 2, true, false],
    ['readme', 2, false, false],
    ['fluxo', 2, false, true],
  ]);
  expect(tasks?.children[1]?.href).toBe('/tasks/README.md');
  expect(tasks?.children[1]?.count).toBeUndefined();
  expect(view[2]?.empty).toBe('Nothing here.');
});

test('a filter keeps the matches, the folders that lead to them open, and all of a matching folder', () => {
  const view = treeView(MEMORY, { filter: 'linkedin' });
  expect(view.map((n) => [n.id, n.open, n.count])).toEqual([
    ['tasks', true, 1],
    ['career', true, 2],
  ]);
  expect(view[0]?.children.map((n) => n.id)).toEqual(['fluxo']);
  const linkedin = view[1]?.children[0];
  expect(linkedin?.parts).toEqual([
    { text: 'linkedin', mark: true },
    { text: '/', mark: false },
  ]);
  expect(linkedin?.open).toBe(true);
  expect(linkedin?.children.map((n) => n.id)).toEqual(['posts', 'rules']);
});

test('a folder opened by its data stays closed under a filter unless it leads somewhere', () => {
  const view = treeView(
    [{ id: 'a', name: 'a/', open: true, children: [{ id: 'x', name: 'x.md' }] }],
    {
      filter: 'a/',
    },
  );
  expect(view[0]?.open).toBe(true);
  const under = treeView(
    [{ id: 'm', name: 'match/', children: [{ id: 'b', name: 'b/', open: true, children: [] }] }],
    { filter: 'match' },
  );
  expect(under[0]?.children[0]?.open).toBe(false);
});

test('a filter that matches nothing leaves nothing', () => {
  expect(treeView(MEMORY, { filter: 'zzz' })).toEqual([]);
});

test('the open folders, for a framework to keep', () => {
  expect(openIds(treeView(MEMORY, { current: 'old' }))).toEqual(['tasks', 'done', 'inbox']);
});

test('the Tab stop is the current item when in sight, else the first row', () => {
  const view = treeView(MEMORY, { current: 'old' });
  expect(tabStop(view, new Set(['tasks', 'done']))).toBe('old');
  expect(tabStop(view, new Set(['tasks']))).toBe('tasks');
  expect(tabStop([], new Set())).toBeUndefined();
});
