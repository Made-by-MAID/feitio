import { describe, expect, test } from 'bun:test';
import { flattenDtcg } from './flatten-dtcg.ts';

describe('flattenDtcg', () => {
  test('walks the groups, inherits $type and keeps descriptions', () => {
    const file = {
      $description: 'the file',
      space: {
        $type: 'dimension',
        $description: 'a group',
        '1': { $value: { value: 0.25, unit: 'rem' }, $description: 'Icon and word.' },
      },
      color: { $type: 'color', text: { $value: 'x', $type: 'color' } },
    };
    expect(flattenDtcg(file)).toEqual([
      {
        path: ['space', '1'],
        type: 'dimension',
        value: { value: 0.25, unit: 'rem' },
        description: 'Icon and word.',
      },
      { path: ['color', 'text'], type: 'color', value: 'x', description: '' },
    ]);
  });

  test('a token without a type anywhere above it is typed unknown', () => {
    expect(flattenDtcg({ a: { $value: 1 } })).toEqual([
      { path: ['a'], type: 'unknown', value: 1, description: '' },
    ]);
  });
});
