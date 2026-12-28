import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { toastComponent, toastSet } from './toast.ts';

describe('toastSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = toastSet(theme, icons);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('every tone, full or title only, the X at rest, hovered, focused', () => {
    expect(set.properties).toEqual(['Status', 'Content', 'Close']);
    expect(set.variants).toHaveLength(16);
  });

  test('lifted paper in its tone, an ink line, room at the foot for the time bar', () => {
    const ok = find('ok', 'full', 'default');
    expect(ok).toMatchObject({
      width: 382,
      fill: { token: 'color.ok-surface' },
      stroke: { paint: { token: 'color.text' } },
      clip: true,
    });
    expect(ok.shadows?.[0]?.token).toBe('shadow.lift');
    expect(ok.layout?.padding.map((p) => p.value)).toEqual([16, 16, 20, 16]);
    expect(ok.children.at(-1)).toMatchObject({ key: 'timer', pinBottom: true, height: 4 });
    expect(find('info', 'full', 'default').fill?.token).toBe('color.surface-top');
  });

  test('an error stays: no time bar', () => {
    expect(find('error', 'full', 'default').children.at(-1)?.key).toBe('close');
  });

  test('title heavy at body size, the link underlined in accent; the X a lined square', () => {
    const body = find('warn', 'full', 'default').children[1] as FrameNode;
    const [title, , link] = body.children as [TextNode, TextNode, TextNode];
    expect(title.style).toMatchObject({ size: 20, weight: 800 });
    expect(link.style).toMatchObject({ underline: true, color: { token: 'color.accent-strong' } });
    expect(find('warn', 'title', 'default').children[1]).toMatchObject({
      children: [{ key: 'title' }],
    });
    const close = find('warn', 'full', 'hover').children[2] as FrameNode;
    expect(close).toMatchObject({ width: 30, margin: [1, 1, 1, 1] });
    expect(close.fill?.value.opacity).toBeCloseTo(0.08);
    const focused = find('warn', 'full', 'focus').children[2] as FrameNode;
    expect(focused.fill?.token).toBe('color.warn-surface');
    expect(focused.shadows?.[0]?.value.spread).toBe(7);
  });

  test('the HTML: the timer except on an error, the close states', () => {
    expect(toastComponent.reference('toast', ['ok', 'full', 'default'])).toContain('class="timer"');
    expect(toastComponent.reference('toast', ['error', 'title', 'default'])).not.toContain('timer');
    expect(toastComponent.reference('toast', ['info', 'full', 'hover'])).toContain('8%');
    expect(toastComponent.reference('toast', [])).toContain('Open the drafts');
  });
});
