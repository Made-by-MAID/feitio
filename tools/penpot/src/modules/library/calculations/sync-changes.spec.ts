import { describe, expect, test } from 'bun:test';
import type { FileSummary, LibraryPlan } from '../data/library.ts';
import { syncChanges } from './sync-changes.ts';

const shape = { id: 's1', name: 'Box', type: 'frame' as const, parentId: 'root', frameId: 'root' };
const plan: LibraryPlan = {
  pages: [{ id: 'p-tokens', name: 'Tokens', shapes: [shape] }],
  components: [
    {
      id: 'c1',
      name: 'Box',
      path: '',
      mainInstanceId: 's1',
      mainInstancePage: 'p-tokens',
      variantId: 'v',
      variantProperties: [],
    },
  ],
  tokenSets: [
    {
      id: 'set-base',
      name: 'base',
      tokens: [{ id: 't1', name: 'space.1', type: 'spacing', value: '4' }],
    },
  ],
  tokenThemes: [{ id: 'th-day', group: 'casa', name: 'day', sets: ['base'] }],
  activeTheme: { themeIds: ['th-day'], setIds: ['set-base'] },
  typographies: [{ id: 'ty1', name: 'body', path: 'Feitio' }],
  colors: [{ id: 'co1', name: 'text', path: 'Feitio/day', color: '#000000', opacity: 1 }],
  assetPath: 'Feitio',
};
const empty: FileSummary = {
  pages: [],
  components: [],
  typographies: [],
  colors: [],
  tokenSets: [],
  tokenThemes: [],
};

describe('syncChanges', () => {
  test('a new file: the empty first page goes, then tokens, themes, assets, pages with their shapes, components', () => {
    const changes = syncChanges(
      { ...empty, pages: [{ id: 'page-1', name: 'Page 1', objects: 1 }] },
      plan,
    );
    expect(changes.map((c) => c.type)).toEqual([
      'del-page',
      'set-token-set',
      'set-token',
      'set-token-theme',
      'set-tokens-status',
      'add-color',
      'add-typography',
      'add-page',
      'add-obj',
      'mov-page',
      'add-component',
    ]);
    expect(changes[2]).toEqual({
      type: 'set-token',
      setId: 'set-base',
      tokenId: 't1',
      attrs: plan.tokenSets[0]?.tokens[0],
    });
    expect(changes[8]).toEqual({
      type: 'add-obj',
      id: 's1',
      pageId: 'p-tokens',
      frameId: 'root',
      parentId: 'root',
      obj: shape,
    });
    expect(changes[10]).toMatchObject({ type: 'add-component', id: 'c1', mainInstanceId: 's1' });
  });

  test('a second sync removes what the first made (and same-named sets and themes), but keeps the rest', () => {
    const current: FileSummary = {
      pages: [
        { id: 'p-tokens', name: 'Tokens', objects: 40 },
        { id: 'mine', name: 'Screens', objects: 12 },
      ],
      components: [
        { id: 'c1', page: 'p-tokens' },
        { id: 'c-his', page: 'mine' },
      ],
      typographies: [
        { id: 'ty1', path: 'Feitio' },
        { id: 'ty-his', path: 'Mine' },
      ],
      colors: [
        { id: 'co1', path: 'Feitio / day' },
        { id: 'co-his', path: 'Feitiozinho' },
      ],
      tokenSets: [
        { id: 'old-base', name: 'base' },
        { id: 'his', name: 'brand' },
      ],
      tokenThemes: [
        { id: 'th-day', group: 'casa', name: 'day' },
        { id: 'his-theme', group: 'brand', name: 'x' },
      ],
    };
    const removals = syncChanges(current, plan).filter(
      (c) => c.type.startsWith('del-') || c.attrs === null,
    );
    expect(removals).toEqual([
      { type: 'del-component', id: 'c1', skipUndelete: true },
      { type: 'del-page', id: 'p-tokens' },
      { type: 'del-typography', id: 'ty1' },
      { type: 'del-color', id: 'co1' },
      { type: 'set-token-theme', id: 'th-day', attrs: null },
      { type: 'set-token-set', id: 'old-base', attrs: null },
    ]);
  });

  test('the only page of a file is never removed when the plan has no page', () => {
    const lone = { ...empty, pages: [{ id: 'page-1', name: 'Page 1', objects: 1 }] };
    expect(
      syncChanges(lone, { ...plan, pages: [], components: [] }).filter(
        (c) => c.type === 'del-page',
      ),
    ).toEqual([]);
  });

  test('a file that takes its tokens from a library says so, and turns no theme on', () => {
    const changes = syncChanges(empty, {
      ...plan,
      activeTheme: undefined,
      tokenSets: [],
      tokenThemes: [],
      tokensSource: { fileId: 'f', libraryId: 'lib' },
    });
    expect(changes[0]).toEqual({ type: 'set-tokens-source', fileId: 'f', libraryId: 'lib' });
    expect(changes.some((c) => c.type === 'set-tokens-status')).toBe(false);
  });
});
