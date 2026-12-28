import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { tagSet } from './tag.ts';

describe('tagSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = tagSet(theme, icons);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('11 kinds × 2 sizes × link or not', () => {
    expect(set.variants).toHaveLength(44);
  });

  test('a status: its icon, colours and surface', () => {
    const ok = find('ok', 'medium', 'no');
    expect((ok.children[0] as FrameNode).instanceOf).toBe('icon/check');
    expect(ok.fill?.token).toBe('color.ok-surface');
    expect(ok.stroke?.paint.token).toBe('color.ok');
    expect(ok.layout?.padding[0].value).toBe(2);
  });

  test('small: no icon, the tight padding, medium weight; a link is underlined', () => {
    const small = find('info', 'small', 'yes');
    expect(small.children).toHaveLength(1);
    expect(small.layout?.padding[0].token).toBe('inset.word-block');
    expect((small.children[0] as TextNode).style).toMatchObject({
      typography: 'typography.tag-medium',
      underline: true,
    });
  });

  test('plain: the raised ground, its line in the same colour; a dot: the group colour', () => {
    expect(find('plain', 'medium', 'no')).toMatchObject({
      fill: { token: 'color.surface-raised' },
      stroke: { paint: { token: 'color.surface-raised' } },
    });
    expect(find('dot-4', 'medium', 'no').children[0]).toMatchObject({
      kind: 'ellipse',
      fill: { token: 'color.group-4' },
    });
  });
});
