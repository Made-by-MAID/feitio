import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { dataTableComponent, dataTableSet } from './data-table.ts';

describe('dataTableSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = dataTableSet(theme, {
    check: icons.get('check') as Icon,
    more: icons.get('more') as Icon,
    all: icons,
  });
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const paper = (design: FrameNode) => design.children.at(-1) as FrameNode;

  test('every state in place: ready, selecting, loading, empty, filtered, failed', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual([
      'ready',
      'selecting',
      'loading',
      'empty',
      'filtered',
      'failed',
    ]);
  });

  test('the table on top paper, a box and a menu on each row, no hairline under the last', () => {
    const table = paper(find('ready'));
    expect(table).toMatchObject({
      fill: { token: 'color.surface-top' },
      stroke: { paint: { token: 'color.line' } },
    });
    const keys = table.children.map((c) => c.key);
    expect(keys).toEqual([
      'caption',
      'head',
      'head-rule',
      'row-0',
      'rule-0',
      'row-1',
      'rule-1',
      'row-2',
    ]);
    const row = table.children[3] as FrameNode;
    expect(((row.children[0] as FrameNode).children[0] as FrameNode).fill?.value.hex).toBe(
      '#ffffff',
    );
    expect(((row.children[4] as FrameNode).children[0] as FrameNode).name).toBe('Menu');
  });

  test('selecting: the ink bar on top, every box inked', () => {
    const design = find('selecting');
    const bar = design.children[0] as FrameNode;
    expect(bar.fill?.token).toBe('color.text');
    expect((bar.children[0] as TextNode).style.color.token).toBe('color.surface');
    expect((bar.children[1] as FrameNode).stroke?.paint.token).toBe('color.surface');
    const head = paper(design).children[1] as FrameNode;
    expect(((head.children[0] as FrameNode).children[0] as FrameNode).fill?.token).toBe(
      'color.text',
    );
  });

  test('loading in skeleton; the messages in the middle, a failure in wine', () => {
    const row = paper(find('loading')).children[3] as FrameNode;
    const bone = (row.children[1] as FrameNode).children[0] as FrameNode;
    expect(bone).toMatchObject({ height: 12.8, fill: { token: 'color.surface' } });
    expect((row.children[0] as FrameNode).children).toHaveLength(0);
    const message = paper(find('failed')).children.at(-1) as FrameNode;
    const title = (message.children[0] as FrameNode).children[0] as TextNode;
    expect(title.style.color.token).toBe('color.error');
    const empty = paper(find('empty')).children.at(-1) as FrameNode;
    expect(((empty.children[0] as FrameNode).children[0] as TextNode).style.color.token).toBe(
      'color.text',
    );
  });

  test('the reference: the state, the bar, the skeleton', () => {
    expect(dataTableComponent.reference('data-table', ['selecting'])).toContain('data-selecting');
    expect(dataTableComponent.reference('data-table', ['loading'])).toContain('aria-busy="true"');
    expect(dataTableComponent.reference('data-table', ['empty'])).toContain('data-state="empty"');
    expect(dataTableComponent.reference('data-table', ['ready'])).toContain('feitio-menu');
  });
});
