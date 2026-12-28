import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { thumbnailComponent, thumbnailSet } from './thumbnail.ts';

describe('thumbnailSet', async () => {
  const { theme } = await feitioFixture();
  const set = thumbnailSet(theme);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('small square, medium and large in 4:5, the line outside', () => {
    expect(set.variants).toHaveLength(9);
    expect(find('small', 'default')).toMatchObject({ width: 38, height: 38 });
    expect(find('medium', 'default')).toMatchObject({ width: 78, height: 98 });
    expect(find('large', 'default')).toMatchObject({ width: 158, height: 198 });
  });

  test('the type on raised paper, a soft line; hovered it is inked and lifted', () => {
    const rest = find('medium', 'default');
    expect(rest.fill?.token).toBe('color.surface-raised');
    expect(rest.stroke?.paint.token).toBe('color.line');
    expect((rest.children[0] as TextNode).style).toMatchObject({
      weight: 800,
      color: { token: 'color.text-soft' },
    });
    const hover = find('medium', 'hover');
    expect(hover.stroke?.paint.token).toBe('color.text');
    expect(hover.shadows?.[0]?.token).toBe('shadow.lift');
    expect(find('small', 'focus').halo?.paint.token).toBe('color.surface');
  });

  test('the reference is a link with the state written as its CSS', () => {
    expect(thumbnailComponent.reference('thumbnail', ['large', 'hover'])).toContain('shadow-lift');
    expect(thumbnailComponent.reference('thumbnail', ['small', 'focus'])).toContain(
      'outline-offset',
    );
    expect(thumbnailComponent.reference('thumbnail', ['medium', 'default'])).not.toContain(
      'data-size',
    );
  });
});
