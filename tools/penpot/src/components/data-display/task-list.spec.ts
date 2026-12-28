import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { taskListComponent, taskListSet } from './task-list.ts';

describe('taskListSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = taskListSet(theme, icons);
  const [detailed, bare] = set.variants.map((v) => v.design) as [FrameNode, FrameNode];

  test('a link with its detail on the left, the status Tag with its own word on the right', () => {
    const row = detailed.children[1] as FrameNode;
    const [name, tag] = row.children as [FrameNode, FrameNode];
    expect((name.children[0] as TextNode).style).toMatchObject({
      underline: true,
      typography: 'typography.tag',
    });
    expect((name.children[1] as TextNode).style.color.token).toBe('color.text-soft');
    expect(tag.fill?.token).toBe('color.warn-surface');
    expect((tag.children.at(-1) as TextNode).text).toBe('Waiting');
    expect(tag.margin).toEqual([1, 1, 1, 1]);
    expect(((bare.children[1] as FrameNode).children[0] as FrameNode).children).toHaveLength(1);
  });

  test('the reference writes each tag with its status', () => {
    const html = taskListComponent.reference('task-list', ['yes']) as string;
    expect(html).toContain('data-status="error"');
    expect(html).toContain('<small>Due Nov 10</small>');
    expect(taskListComponent.reference('task-list', ['no'])).not.toContain('<small>');
  });
});
