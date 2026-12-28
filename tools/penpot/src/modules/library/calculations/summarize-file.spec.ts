import { describe, expect, test } from 'bun:test';
import { summarizeFile } from './summarize-file.ts';

const ids = {
  set: (name: string) => `set:${name}`,
  theme: (group: string, name: string) => `theme:${group}/${name}`,
};

describe('summarizeFile', () => {
  test("reads pages, components, assets and the tokens' DTCG form from get-file", () => {
    const file = {
      data: {
        pages: ['p1', 'p2'],
        pagesIndex: { p1: { name: 'Tokens', objects: { a: {}, b: {} } }, p2: { name: 'Page 1' } },
        components: { c1: { id: 'c1', mainInstancePage: 'p1' } },
        typographies: { t1: { id: 't1', path: 'Feitio' } },
        colors: { k1: { id: 'k1' } },
        tokensLib: {
          base: { space: {} },
          'casa/day': {},
          $themes: [{ id: 'external', name: 'day', group: 'casa' }, { name: 'loose' }],
          $metadata: {},
        },
      },
    };
    expect(summarizeFile(file, ids)).toEqual({
      pages: [
        { id: 'p1', name: 'Tokens', objects: 2 },
        { id: 'p2', name: 'Page 1', objects: 0 },
      ],
      components: [{ id: 'c1', page: 'p1' }],
      typographies: [{ id: 't1', path: 'Feitio' }],
      colors: [{ id: 'k1', path: '' }],
      tokenSets: [
        { id: 'set:base', name: 'base' },
        { id: 'set:casa/day', name: 'casa/day' },
      ],
      tokenThemes: [
        { id: 'theme:casa/day', group: 'casa', name: 'day' },
        { id: 'theme:/loose', group: '', name: 'loose' },
      ],
    });
  });

  test('a file with nothing in it', () => {
    expect(summarizeFile({}, ids)).toEqual({
      pages: [],
      components: [],
      typographies: [],
      colors: [],
      tokenSets: [],
      tokenThemes: [],
    });
  });
});
