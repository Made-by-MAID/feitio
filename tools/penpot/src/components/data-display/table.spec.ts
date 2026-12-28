import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { cellPadding, hoverTint, tableComponent, tableSet, tagMarkup } from './table.ts';

describe('tableSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = tableSet(theme, icons);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('comfortable and compact cells, from base.css', () => {
    expect(cellPadding('comfortable')).toEqual({ block: 13.6, inline: 14.4 });
    expect(cellPadding('compact')).toEqual({ block: 6.4, inline: 9.6 });
    expect(hoverTint(theme).value.opacity).toBeCloseTo(0.04, 5);
  });

  test('the caption, the header in soft bold words over the ink line, rows over hairlines', () => {
    const table = find('table', 'comfortable', 'default');
    expect(table.children.map((c) => c.key).slice(0, 4)).toEqual([
      'caption',
      'head',
      'head-rule',
      'row-0',
    ]);
    const head = table.children[1] as FrameNode;
    expect(((head.children[0] as FrameNode).children[0] as TextNode).style).toMatchObject({
      weight: 700,
      color: { token: 'color.text-soft' },
    });
    expect((table.children[2] as FrameNode).fill?.token).toBe('color.text');
    expect((table.children[4] as FrameNode).fill?.token).toBe('color.line');
    const runs = (table.children[3] as FrameNode).children[1] as FrameNode;
    expect(runs.layout?.justify).toBe('end');
  });

  test('compact cells, a hovered row tinted, cards on a narrow box', () => {
    const compact = (find('table', 'compact', 'default').children[3] as FrameNode)
      .children[0] as FrameNode;
    expect(compact.layout?.padding[0].value).toBe(6.4);
    expect(
      (find('table', 'comfortable', 'hover').children[5] as FrameNode).fill?.token,
    ).toBeUndefined();
    expect((find('table', 'comfortable', 'hover').children[5] as FrameNode).fill).toBeDefined();
    const cards = find('cards', 'comfortable', 'default');
    const card = (cards.children[1] as FrameNode).children[0] as FrameNode;
    expect(card).toMatchObject({
      fill: { token: 'color.surface-top' },
      stroke: { paint: { token: 'color.text' } },
    });
    expect(card.children.map((c) => c.key)).toEqual(['title', 'runs', 'status', 'actions']);
  });

  test('the reference: column widths, density, hover and cards', () => {
    expect(tagMarkup('info', 'Open')).not.toContain('data-status');
    expect(tableComponent.reference('table', ['table', 'compact', 'default'])).toContain(
      'data-density="compact"',
    );
    expect(tableComponent.reference('table', ['table', 'comfortable', 'hover'])).toContain(
      'color-mix',
    );
    expect(tableComponent.reference('table', ['cards', 'comfortable', 'default'])).not.toContain(
      'colgroup',
    );
  });
});
