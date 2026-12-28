import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, PathNode, TextNode } from '../../modules/design/data/node.ts';
import { arcPath, filterFieldComponent, filterFieldSet } from './filter-field.ts';

describe('filterFieldSet', async () => {
  const { theme } = await feitioFixture();
  const set = filterFieldSet(theme);
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const box = (state: string) => find(state).children[0] as FrameNode;
  const count = (state: string) =>
    ((find(state).children[1] as FrameNode).children[0] as TextNode | undefined)?.text;

  test('six states; the box at its widest, the count keeping its room', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual([
      'empty',
      'filled',
      'hover',
      'focus',
      'waiting',
      'busy',
    ]);
    expect(box('empty')).toMatchObject({ width: 352, height: 44 });
    expect(find('empty').children[1]).toMatchObject({ width: 112, children: [] });
    expect(count('filled')).toBe('3 / 12');
  });

  test('the field inside: hover in the strong accent, focus with its ring', () => {
    const input = (state: string) => box(state).children[0] as FrameNode;
    expect(input('empty')).toMatchObject({ width: 350, at: { x: 1, y: 1 } });
    expect(input('hover').stroke?.paint.token).toBe('color.accent-strong');
    expect(input('focus').halo).toBeDefined();
  });

  test('waiting: the soft line under the box; busy: the spinner and its words', () => {
    expect(box('waiting').children[1]).toMatchObject({
      fill: { token: 'color.text-soft' },
      height: 2,
    });
    const spinner = (box('busy').children[0] as FrameNode).children[1] as FrameNode;
    expect((spinner.children[0] as PathNode).stroke?.cap).toBe('round');
    expect(count('busy')).toBe('Searching…');
  });

  test('arcPath: a quarter is one curve from its start to its end', () => {
    expect(arcPath(0, 0, 10, 0, 90)).toBe('M10.000 0.000 C10.000 5.523 5.523 10.000 0.000 10.000');
    expect(arcPath(0, 0, 10, 0, 180).match(/C/g)).toHaveLength(2);
  });

  test('the HTML', () => {
    expect(filterFieldComponent.reference('filter-field', ['busy'])).toContain('Searching…');
    expect(filterFieldComponent.reference('filter-field', ['waiting'])).toContain('scale: 0.5 1');
    expect(filterFieldComponent.reference('filter-field', [])).toContain('value="design"');
  });
});
