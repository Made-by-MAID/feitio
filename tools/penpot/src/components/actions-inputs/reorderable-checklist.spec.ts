import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { reorderableChecklistComponent, reorderableChecklistSet } from './reorderable-checklist.ts';

describe('reorderableChecklistSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = reorderableChecklistSet(theme, icons.get('menu') as Icon);
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;

  test('at rest: items on top paper with the hairline, the handle and the checkbox', () => {
    const first = find('rest').children[0] as FrameNode;
    expect(first).toMatchObject({
      fill: { token: 'color.surface-top' },
      stroke: { paint: { token: 'color.line' } },
      minH: 42,
    });
    expect(first.children.map((c) => c.key)).toEqual(['handle', 'choice']);
  });

  test('a handle hovered: ink on raised paper; an item held: the ink line and the lift', () => {
    const handle = (find('handle-hover').children[0] as FrameNode).children[0] as FrameNode;
    expect(handle.fill?.token).toBe('color.surface-raised');
    expect(find('held').children[1]).toMatchObject({
      stroke: { paint: { token: 'color.text' } },
      shadows: [{ token: 'shadow.lift' }],
    });
  });

  test('dragging: the lifted item drawn over the dashed gap where it was', () => {
    const drag = find('dragging');
    expect(drag.layout).toBeUndefined();
    expect(drag.children[3]).toMatchObject({ key: 'lifted', at: { y: 27 } });
    expect(drag.children[0]).toMatchObject({ stroke: { style: 'dashed' }, children: [] });
  });

  test('the HTML', () => {
    expect(
      reorderableChecklistComponent.reference('reorderable-checklist', ['dragging']),
    ).toContain('data-lifted');
    expect(reorderableChecklistComponent.reference('reorderable-checklist', ['held'])).toContain(
      'data-held',
    );
    expect(reorderableChecklistComponent.reference('reorderable-checklist', [])).toContain(
      'Pick the art',
    );
  });
});
