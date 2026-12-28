import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, PathNode } from '../../modules/design/data/node.ts';
import { noticeComponent, noticeSet } from './notice.ts';

describe('noticeSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = noticeSet(theme, icons);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('every status without and with the X (at rest, hovered, focused); the timed thread on info and ok', () => {
    expect(set.properties).toEqual(['Status', 'Close', 'State']);
    expect(set.variants).toHaveLength(18);
    expect(find('warn', 'timed', 'default')).toBeUndefined();
    expect(find('ok', 'timed', 'default')).toBeDefined();
  });

  test('one notice per status, the icon a little lower, the text filling the rest', () => {
    const warn = find('warn', 'no', 'default');
    const [icon, words] = warn.children as [FrameNode, FrameNode];
    expect(icon).toMatchObject({ instanceOf: 'icon/warn', margin: [1.6, 0, 0, 0] });
    expect(words.h).toBe('fill');
    expect(warn).toMatchObject({
      width: 398,
      fill: { token: 'color.warn-surface' },
      stroke: { paint: { token: 'color.warn' } },
    });
    expect(find('info', 'no', 'default').fill?.token).toBe('color.surface-top');
  });

  test('the X: a round of control.min-size-small pulled into the corner; a soft ground on hover, the ring on focus', () => {
    const close = find('error', 'yes', 'default').children[2] as FrameNode;
    expect(close).toMatchObject({ width: 32, height: 32, margin: [-8, -8, 0, 0] });
    expect((close.children[0] as FrameNode).instanceOf).toBe('icon/close');
    expect(close.fill).toBeUndefined();
    const hover = find('info', 'yes', 'hover').children[2] as FrameNode;
    expect(hover.fill?.value.opacity).toBeCloseTo(0.08);
    const focus = find('info', 'yes', 'focus').children[2] as FrameNode;
    expect(focus.stroke?.paint.token).toBe('color.accent');
  });

  test('timed: the thread around the X, in the status colour on ok', () => {
    const ok = (find('ok', 'timed', 'default').children[2] as FrameNode).children[0] as PathNode;
    expect(ok.stroke?.paint.token).toBe('color.ok');
    const info = (find('info', 'timed', 'default').children[2] as FrameNode)
      .children[0] as PathNode;
    expect(info.stroke?.paint.token).toBe('color.text-soft');
  });

  test('the HTML: the tools, the thread, the states as the CSS they turn on', () => {
    expect(noticeComponent.reference('notice', ['error'])).toContain('data-status="error"');
    expect(noticeComponent.reference('notice', ['info'])).not.toContain('data-status');
    expect(noticeComponent.reference('notice', ['ok', 'timed', 'default'])).toContain(
      'class="ring"',
    );
    expect(noticeComponent.reference('notice', ['info', 'yes', 'hover'])).toContain('8%');
    expect(noticeComponent.reference('notice', ['info', 'yes', 'focus'])).toContain(
      'outline-offset: 0',
    );
  });
});
