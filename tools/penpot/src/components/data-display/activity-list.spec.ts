import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { activityListComponent, activityListSet, baselineDrop } from './activity-list.ts';

describe('activityListSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = activityListSet(theme, {
    right: icons.get('chevron-right') as Icon,
    down: icons.get('chevron-down') as Icon,
  });
  const [closed, open, empty] = set.variants.map((v) => v.design) as [
    FrameNode,
    FrameNode,
    FrameNode,
  ];

  test('the small words sit on the big ones’ baseline', () => {
    expect(baselineDrop(20, 16, 1.6)).toBeCloseTo(4.4, 5);
  });

  test('a line per event: the small avatar, who in bold, what, when in soft ink', () => {
    const first = closed.children[0] as FrameNode;
    const [seal, body] = first.children as [FrameNode, FrameNode];
    expect(seal).toMatchObject({ width: 26, fill: { token: 'color.text' } });
    const [who, what, when] = (body.children[0] as FrameNode).children as TextNode[];
    expect(who?.style.weight).toBe(700);
    expect(what?.text).toBe(' published the post ');
    expect(when?.style.color.token).toBe('color.text-soft');
    expect(closed.children[1]).toMatchObject({ key: 'rule-1', fill: { token: 'color.line' } });
  });

  test('a detail folded in Details, closed or open; or nothing yet', () => {
    const details = (row: FrameNode) => (row.children[1] as FrameNode).children[1] as FrameNode;
    expect(details(closed.children[2] as FrameNode).children).toHaveLength(1);
    const opened = details(open.children[2] as FrameNode);
    expect(opened.children).toHaveLength(2);
    expect(((opened.children[0] as FrameNode).children[0] as FrameNode).instanceOf).toBe(
      'icon/chevron-down',
    );
    expect((empty.children[0] as TextNode).text).toBe('Nothing happened here yet.');
  });

  test('the reference', () => {
    expect(activityListComponent.reference('activity-list', ['open'])).toContain(
      '<details class="feitio-details" open>',
    );
    expect(activityListComponent.reference('activity-list', ['empty'])).toContain(
      'feitio-activity-empty',
    );
  });
});
