import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { tagComponent, tagSet } from './tag.ts';

describe('tagSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = tagSet(theme, icons);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('11 kinds × 2 sizes × (a word, or a link at rest, hovered, focused)', () => {
    expect(set.properties).toEqual(['Kind', 'Size', 'Link', 'State']);
    expect(set.variants).toHaveLength(88);
  });

  test('a link under the pointer: its line in ink; focused: the ring outside the line', () => {
    expect(find('plain', 'medium', 'yes', 'hover').stroke?.paint.token).toBe('color.text');
    expect(find('ok', 'medium', 'yes', 'hover').stroke?.paint.token).toBe('color.text');
    const focused = find('ok', 'small', 'yes', 'focus');
    expect(focused.stroke?.paint.token).toBe('color.ok');
    expect(focused.halo?.paint.token).toBe('color.surface');
    expect(focused.shadows?.[0]?.value.spread).toBe(7);
  });

  test('the HTML: the hover as the CSS it turns on, the focus ring', () => {
    expect(tagComponent.reference('tag', ['ok', 'medium', 'yes', 'hover'])).toContain(
      'border-color: var(--feitio-color-text)',
    );
    expect(tagComponent.reference('tag', ['ok', 'medium', 'yes', 'focus'])).toContain(
      'outline-offset',
    );
  });

  test('a status: its icon, colours and surface', () => {
    const ok = find('ok', 'medium', 'no', 'default');
    expect((ok.children[0] as FrameNode).instanceOf).toBe('icon/check');
    expect(ok.fill?.token).toBe('color.ok-surface');
    expect(ok.stroke?.paint.token).toBe('color.ok');
    expect(ok.layout?.padding[0].value).toBe(2);
  });

  test('small: no icon, the tight padding, medium weight; a link is underlined', () => {
    const small = find('info', 'small', 'yes', 'default');
    expect(small.children).toHaveLength(1);
    expect(small.layout?.padding[0].token).toBe('inset.word-block');
    expect((small.children[0] as TextNode).style).toMatchObject({
      typography: 'typography.tag-medium',
      underline: true,
    });
  });

  test('plain: the raised ground, its line in the same colour; a dot: the group colour', () => {
    expect(find('plain', 'medium', 'no', 'default')).toMatchObject({
      fill: { token: 'color.surface-raised' },
      stroke: { paint: { token: 'color.surface-raised' } },
    });
    expect(find('dot-4', 'medium', 'no', 'default').children[0]).toMatchObject({
      kind: 'ellipse',
      fill: { token: 'color.group-4' },
    });
  });
});
