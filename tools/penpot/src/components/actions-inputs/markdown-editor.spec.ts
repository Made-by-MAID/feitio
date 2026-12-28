import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { markdownEditorComponent, markdownEditorSet } from './markdown-editor.ts';

describe('markdownEditorSet', async () => {
  const { theme } = await feitioFixture();
  const set = markdownEditorSet(theme);
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const views = (state: string) =>
    ((find(state).children[0] as FrameNode).children[0] as FrameNode).children as FrameNode[];

  test('five states: the bar on raised paper, then the source six rows tall at least', () => {
    expect(set.variants).toHaveLength(5);
    const [bar, write] = find('write').children as [FrameNode, FrameNode];
    expect(bar.fill?.token).toBe('color.surface-raised');
    expect(write.minH).toBeCloseTo(6 * 14.08 * 1.6 + 32);
    expect((write.children[0] as TextNode).style.size).toBe(14.08);
  });

  test('the views: the pressed one in ink on top paper, a hovered one with the hairline', () => {
    expect(views('write')[0]?.stroke?.paint.token).toBe('color.text');
    expect(views('view-hover')[1]?.stroke?.paint.token).toBe('color.line');
    expect(views('preview')[1]?.fill?.token).toBe('color.surface-top');
  });

  test('focus, the preview and a link to no note', () => {
    expect((find('focus').children[1] as FrameNode).stroke?.paint.token).toBe('color.accent');
    expect(((find('preview').children[1] as FrameNode).children[0] as TextNode).text).toBe(
      'Thursday post',
    );
    const broken = find('broken').children[2] as FrameNode;
    expect((broken.children[0] as TextNode).style.color.token).toBe('color.error');
  });

  test('the HTML', () => {
    expect(markdownEditorComponent.reference('markdown-editor', ['broken'])).toContain(
      '<mark>[[Old plan]]</mark>',
    );
    expect(markdownEditorComponent.reference('markdown-editor', ['preview'])).toContain(
      'data-view="preview"',
    );
    expect(markdownEditorComponent.reference('markdown-editor', [])).toContain('rows="6"');
  });
});
