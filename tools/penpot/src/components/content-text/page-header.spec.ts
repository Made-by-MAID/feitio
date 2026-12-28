import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { narrow, pageHeaderComponent, pageHeaderSet } from './page-header.ts';

describe('pageHeaderSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = pageHeaderSet(theme, icons);
  const find = (kind: string) => set.variants.find((v) => v.props[0] === kind)?.design as FrameNode;
  const head = (kind: string) => find(kind).children.at(-1) as FrameNode;

  test('a title alone has no way back and no actions', () => {
    expect(find('title').children).toHaveLength(1);
    expect(head('title').children).toHaveLength(1);
  });

  test('the trail or one link back above; the actions at the end, lined up at the bottom', () => {
    expect(find('trail').children[0]?.name).toBe('Breadcrumbs');
    expect(find('back').children[0]?.key).toBe('back');
    expect(head('trail').layout).toMatchObject({ align: 'end', justify: 'space-between' });
  });

  test('a disabled action says why, under it; the header then lines up at the top', () => {
    expect(head('reason').layout?.align).toBe('start');
    const actions = head('reason').children[1] as FrameNode;
    expect(actions.width).toBe(256);
    expect(actions.children[1]?.key).toBe('reason');
  });

  test('on a phone everything stacks', () => {
    expect(narrow(360)).toBe(true);
    expect(head('phone').layout?.dir).toBe('column');
    expect(pageHeaderComponent.reference('page-header', ['reason'])).toContain('class="reason"');
    expect(pageHeaderComponent.reference('page-header', ['back'])).toContain('class="back"');
    expect(pageHeaderComponent.reference('page-header', ['phone'])).toContain('width: 360px');
  });
});
