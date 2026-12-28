import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { codeBlockComponent, codeBlockMarkup, codeBlockSet } from './code-block.ts';

describe('codeBlockSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = codeBlockSet(theme, icons.get('check') as Icon);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('raised paper: the bar, a hairline, the code in its role colours', () => {
    const block = find('html', 'default');
    expect(block.fill?.token).toBe('color.surface-raised');
    const [bar, hairline, pre] = block.children as [FrameNode, FrameNode, FrameNode];
    expect(bar.layout?.justify).toBe('space-between');
    expect(hairline.fill?.token).toBe('color.line');
    const pieces = (pre.children[0] as FrameNode).children as TextNode[];
    expect(pieces.map((p) => p.style.color.token)).toContain('color.ok');
    expect(pieces.find((p) => p.text === 'a')?.style.color.token).toBe('color.accent-strong');
  });

  test('Copy lifted on hover, "Copied" in ok once done, the ring on the code when focused', () => {
    const copy = (state: string) =>
      (find('html', state).children[0] as FrameNode).children[1] as FrameNode;
    expect(copy('hover').shadows?.[0]?.token).toBe('shadow.lift');
    expect(copy('copied').stroke?.paint.token).toBe('color.ok');
    expect((copy('copied').children[0] as TextNode).text).toBe('Copied');
    expect((find('html', 'focus').children[2] as FrameNode).halo?.paint.token).toBe(
      'color.surface-raised',
    );
  });

  test('the HTML: data-done, the lift, the ring; a width only when standalone', () => {
    expect(codeBlockComponent.reference('code-block', ['html', 'copied'])).toContain('data-done');
    expect(codeBlockComponent.reference('code-block', ['html', 'hover'])).toContain('shadow-lift');
    expect(codeBlockComponent.reference('code-block', ['html', 'focus'])).toContain(
      'outline-offset',
    );
    expect(codeBlockComponent.reference('code-block', ['shell', 'default'])).toContain('bun add');
    expect(codeBlockMarkup(['html', 'default'], null)).not.toContain('width');
  });
});
