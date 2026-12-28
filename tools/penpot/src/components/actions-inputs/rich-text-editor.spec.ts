import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { richTextEditorComponent, richTextEditorSet } from './rich-text-editor.ts';

describe('richTextEditorSet', async () => {
  const { theme } = await feitioFixture();
  const set = richTextEditorSet(theme);
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const bold = (state: string) => (find(state).children[0] as FrameNode).children[0] as FrameNode;

  test('nine states: the tools over the area, four reading lines tall at least', () => {
    expect(set.variants).toHaveLength(9);
    const [tools, area] = find('empty').children as [FrameNode, FrameNode];
    expect(tools.children.map((c) => c.key)).toEqual([
      'bold',
      'italic',
      'list',
      'link',
      'hairline',
    ]);
    expect(area.minH).toBe(128);
    expect((area.children[0] as TextNode).style.color.token).toBe('color.text-soft');
  });

  test('a tool: hairline when hovered, ink on raised paper when pressed, the ring inside when focused', () => {
    expect(bold('tool-hover').stroke?.paint.token).toBe('color.line');
    expect(bold('pressed')).toMatchObject({
      fill: { token: 'color.surface-raised' },
      stroke: { paint: { token: 'color.text' } },
    });
    expect(bold('tool-focus').stroke).toMatchObject({
      align: 'inner',
      paint: { token: 'color.accent' },
    });
  });

  test('the editor: hovered, focused, wrong; the link field between the tools and the area', () => {
    expect(find('hover').stroke?.paint.token).toBe('color.accent-strong');
    expect(find('focus').halo).toBeDefined();
    expect(find('error').stroke?.paint.token).toBe('color.error');
    expect(find('link').children[1]?.key).toBe('link-field');
    const list = (find('filled').children[1] as FrameNode).children[1] as FrameNode;
    expect(((list.children[2] as FrameNode).children[1] as TextNode).style.underline).toBe(true);
  });

  test('the HTML', () => {
    expect(richTextEditorComponent.reference('rich-text-editor', ['link'])).toContain('link-field');
    expect(richTextEditorComponent.reference('rich-text-editor', ['pressed'])).toContain(
      'aria-pressed="true"',
    );
    expect(richTextEditorComponent.reference('rich-text-editor', ['tool-focus'])).toContain(
      'outline-offset',
    );
    expect(richTextEditorComponent.reference('rich-text-editor', [])).toContain('data-empty');
  });
});
