import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { fileInputComponent, fileInputSet } from './file-input.ts';

describe('fileInputSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = fileInputSet(theme, icons.get('close') as Icon);
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const drop = (state: string) => find(state).children[0] as FrameNode;
  const button = (state: string) => drop(state).children[2] as FrameNode;

  test('six states; the area dashed in soft ink, twice the line, its words and the button centred', () => {
    expect(set.variants).toHaveLength(6);
    expect(drop('default')).toMatchObject({
      width: 396,
      stroke: { style: 'dashed', width: { value: 2 } },
    });
    expect(drop('default').layout?.align).toBe('center');
    expect((drop('default').children[1] as TextNode).style.typography).toBe('typography.caption');
  });

  test('the button lifted when hovered, ringed when focused, dashed when disabled', () => {
    expect(button('hover').shadows?.[0]?.token).toBe('shadow.lift');
    expect(button('focus').halo).toBeDefined();
    expect(button('disabled').stroke?.style).toBe('dashed');
  });

  test('files over it: solid ink on raised paper, its own words; refused: the reasons under it', () => {
    expect(drop('over')).toMatchObject({
      fill: { token: 'color.surface-raised' },
      stroke: { style: 'solid' },
    });
    expect((drop('over').children[0] as TextNode).text).toBe('Drop to attach');
    expect((find('refused').children[1] as FrameNode).children).toHaveLength(2);
  });

  test('the HTML', () => {
    expect(fileInputComponent.reference('file-input', ['over'])).toContain('data-over');
    expect(fileInputComponent.reference('file-input', ['refused'])).toContain('scan.pdf');
    expect(fileInputComponent.reference('file-input', [])).toContain('Choose files');
  });
});
