import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../modules/design/data/node.ts';
import type { Icon } from '../modules/feitio/data/icon.ts';
import { checkboxSet } from './actions-inputs/checkbox.ts';
import { linkCardSet } from './actions-inputs/link-card.ts';
import { segmentedSet } from './actions-inputs/segmented-control.ts';
import { iconSet } from './foundations/icon.ts';
import { breadcrumbsSet } from './navigation/breadcrumbs.ts';
import { tabListSet } from './navigation/tab-list.ts';

describe('the smaller sets', async () => {
  const { theme, icons } = await feitioFixture();
  const chevron = icons.get('chevron-right') as Icon;

  test('Checkbox: Chrome’s box, inked with a tick when checked, greyed when disabled', () => {
    const set = checkboxSet(theme);
    expect(set.variants.map((v) => v.props.join())).toEqual([
      'no,default',
      'no,focus',
      'no,disabled',
      'yes,default',
      'yes,focus',
      'yes,disabled',
    ]);
    const checked = (set.variants[5] as { design: FrameNode }).design.children[0] as FrameNode;
    expect(checked).toMatchObject({ fill: { token: 'color.text' }, opacity: 0.4 });
    expect(checked.children).toHaveLength(1);
    expect(
      ((set.variants[0] as { design: FrameNode }).design.children[0] as FrameNode).stroke?.align,
    ).toBe('inner');
  });

  test('LinkCard: title and arrow apart, the sentence wraps; lifted when hovered', () => {
    const set = linkCardSet(theme, chevron);
    const [rest, hover] = set.variants.map((v) => v.design as FrameNode) as [FrameNode, FrameNode];
    expect(rest).toMatchObject({ width: 318 });
    expect((rest.children[0] as FrameNode).layout?.justify).toBe('space-between');
    expect(hover.shadows?.[0]?.token).toBe('shadow.lift');
  });

  test('TabList: the current tab in ink on its bar, a hairline under the row', () => {
    const set = tabListSet(theme);
    const list = set.variants[1]?.design as FrameNode;
    const [current, posts] = list.children as [FrameNode, FrameNode];
    expect((current.children.at(-1) as FrameNode).fill?.token).toBe('color.text');
    expect((posts.children.at(-1) as FrameNode).fill).toBeUndefined();
    expect((posts.children[1] as TextNode).text).toBe('12');
    expect(list.children.at(-1)).toMatchObject({
      key: 'hairline',
      pinBottom: true,
      fill: { token: 'color.line' },
    });
  });

  test('SegmentedControl: the pressed option inked', () => {
    const set = segmentedSet(theme);
    const second = set.variants[2]?.design as FrameNode;
    expect((second.children[1] as FrameNode).fill?.token).toBe('color.text');
    expect((second.children[0] as FrameNode).fill).toBeUndefined();
  });

  test('Breadcrumbs: links underlined, a chevron between, the current page soft', () => {
    const crumbs = breadcrumbsSet(theme, chevron).variants[1]?.design as FrameNode;
    expect(crumbs.children).toHaveLength(3);
    const current = crumbs.children[2] as FrameNode;
    expect((current.children[0] as FrameNode).instanceOf).toBe('icon/chevron-right');
    expect((current.children[1] as TextNode).style.color.token).toBe('color.text-soft');
    expect(((crumbs.children[0] as FrameNode).children[0] as TextNode).style.underline).toBe(true);
  });

  test('Icon: one 24px variant per icon', () => {
    const set = iconSet(theme, [...icons.values()]);
    expect(set.variants.length).toBe(icons.size);
    expect(set.variants[0]?.design).toMatchObject({ width: 24, height: 24 });
  });
});
