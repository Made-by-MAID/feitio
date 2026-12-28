import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { attachmentListComponent, attachmentListSet } from './attachment-list.ts';

describe('attachmentListSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = attachmentListSet(theme, icons.get('check') as Icon);
  const [editable, readonly] = set.variants.map((v) => v.design) as [FrameNode, FrameNode];
  const rows = (list: FrameNode) =>
    list.children.filter((c) => c.key.startsWith('file-')) as FrameNode[];

  test('the list on the top paper in a soft line, rows apart by hairlines', () => {
    expect(editable).toMatchObject({
      width: 558,
      fill: { token: 'color.surface-top' },
      stroke: { paint: { token: 'color.line' } },
    });
    expect(editable.children.map((c) => c.key)).toEqual([
      'file-0',
      'rule-1',
      'file-1',
      'rule-2',
      'file-2',
    ]);
  });

  test('done, uploading with its bar, failed in wine; each with its button', () => {
    const [done, uploading, failed] = rows(editable) as [FrameNode, FrameNode, FrameNode];
    expect(done.children[0]).toMatchObject({ width: 46, height: 46 });
    expect(((done.children[1] as FrameNode).children[0] as TextNode).style.underline).toBe(true);
    const bar = (uploading.children[1] as FrameNode).children[1] as FrameNode;
    expect(bar).toMatchObject({ width: 240, height: 6, fill: { token: 'color.line' } });
    expect((bar.children[0] as FrameNode).width).toBeCloseTo(153.6, 1);
    const reason = (failed.children[1] as FrameNode).children[1] as TextNode;
    expect(reason.style).toMatchObject({ weight: 700, color: { token: 'color.error' } });
    expect(((failed.children[2] as FrameNode).children[0] as TextNode).text).toBe('Try again');
    expect(rows(readonly).every((r) => r.children.length === 2)).toBe(true);
  });

  test('the reference writes the states and the buttons', () => {
    const html = attachmentListComponent.reference('attachment-list', ['no']) as string;
    expect(html).toContain('data-state="uploading"');
    expect(html).toContain('data-tone="error"');
    expect(html).toContain('>Remove</button>');
    expect(attachmentListComponent.reference('attachment-list', ['yes'])).not.toContain('<button');
  });
});
