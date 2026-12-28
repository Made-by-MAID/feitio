import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { baselineOf, linkComponent, linkSet } from './link.ts';

describe('linkSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = linkSet(theme, icons.get('new-tab') as Icon);
  const find = (tab: string, state: string) =>
    set.variants.find((v) => v.props.join() === `${tab},${state}`)?.design as FrameNode;
  const underline = (link: FrameNode) => (link.children[0] as FrameNode).children[1] as FrameNode;

  test('the word in the orange made for text, the underline a bar at the border width', () => {
    const word = (find('no', 'default').children[0] as FrameNode).children[0] as TextNode;
    expect(word.style.color.token).toBe('color.accent-strong');
    expect(underline(find('no', 'default'))).toMatchObject({ height: 1, pinBottom: true });
  });

  test('hover doubles the underline; focus brings the ring', () => {
    expect(underline(find('no', 'hover')).height).toBe(2);
    expect(find('yes', 'focus').shadows?.[0]?.value.spread).toBe(6);
  });

  test('a new tab: the icon after the words', () => {
    expect((find('yes', 'default').children[1] as FrameNode).instanceOf).toBe('icon/new-tab');
    expect(linkComponent.reference('link', ['yes', 'hover'])).toContain('target="_blank"');
  });

  test('the baseline of the reading face in its line box', () => {
    expect(baselineOf(20, 1.6)).toBeCloseTo(22.71, 1);
  });
});
