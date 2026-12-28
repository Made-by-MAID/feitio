import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { reorderableTilesComponent, reorderableTilesSet } from './reorderable-tiles.ts';

describe('reorderableTilesSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = reorderableTilesSet(theme, icons.get('menu') as Icon);
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;

  test('tiles 10rem wide with the ink line: the handle, the name and the hide button', () => {
    const first = find('rest').children[0] as FrameNode;
    expect(first).toMatchObject({ width: 158, stroke: { paint: { token: 'color.text' } } });
    expect(first.children.map((c) => c.key)).toEqual(['handle', 'name', 'toggle']);
    expect(first.children[0]?.margin).toEqual([0, 0, 0, -8]);
  });

  test('a hidden tile stays, soft and dashed, with Show', () => {
    const hidden = find('rest').children[2] as FrameNode;
    expect(hidden).toMatchObject({ stroke: { style: 'dashed', paint: { token: 'color.line' } } });
    expect(hidden.fill).toBeUndefined();
    expect(((hidden.children[2] as FrameNode).children[0] as TextNode).text).toBe('Show');
  });

  test('held: lifted; dragging: floating over the gap, dashed in ink', () => {
    expect(find('held').children[0]).toMatchObject({ shadows: [{ token: 'shadow.lift' }] });
    expect(
      ((find('handle-hover').children[0] as FrameNode).children[0] as FrameNode).fill?.token,
    ).toBe('color.surface-raised');
    const drag = find('dragging');
    expect(drag.children[3]).toMatchObject({ key: 'lifted', at: { x: 89 } });
    expect(drag.children[0]).toMatchObject({
      stroke: { style: 'dashed', paint: { token: 'color.text' } },
    });
  });

  test('the HTML', () => {
    expect(reorderableTilesComponent.reference('reorderable-tiles', ['dragging'])).toContain(
      'class="gap"',
    );
    expect(reorderableTilesComponent.reference('reorderable-tiles', ['held'])).toContain(
      'data-held',
    );
    expect(reorderableTilesComponent.reference('reorderable-tiles', [])).toContain('data-hidden');
  });
});
