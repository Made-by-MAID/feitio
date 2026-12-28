import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { filePreviewComponent, filePreviewSet } from './file-preview.ts';

describe('filePreviewSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = filePreviewSet(theme, icons.get('image') as Icon);
  const [image, pdf, other] = set.variants.map((v) => v.design) as [
    FrameNode,
    FrameNode,
    FrameNode,
  ];

  test('a picture or a PDF on raised paper with the caption below', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual(['image', 'pdf', 'other']);
    const picture = image.children[0] as FrameNode;
    expect(picture).toMatchObject({
      width: 214,
      height: 268,
      fill: { token: 'color.surface-raised' },
    });
    expect((picture.children[0] as FrameNode).instanceOf).toBe('icon/image');
    expect(pdf.children[0]).toMatchObject({ width: 478, height: 478 });
    expect((pdf.children[1] as TextNode).style.color.token).toBe('color.text-soft');
  });

  test('anything else: dashed, centred, the words and the download', () => {
    expect(other.stroke?.style).toBe('dashed');
    expect(other.minH).toBe(238);
    expect(other.layout?.padding[0].token).toBe('space.5');
    expect((other.children[1] as TextNode).style.underline).toBe(true);
  });

  test('the reference: figure or the words', () => {
    expect(filePreviewComponent.reference('file-preview', ['image'])).toContain('<img');
    expect(filePreviewComponent.reference('file-preview', ['pdf'])).toContain('<iframe');
    expect(filePreviewComponent.reference('file-preview', ['other'])).toContain(
      'data-kind="other"',
    );
  });
});
