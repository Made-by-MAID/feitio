import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { errorSummaryComponent, errorSummarySet } from './error-summary.ts';

describe('errorSummarySet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = errorSummarySet(theme, icons.get('close') as Icon);
  const [rest, focus] = set.variants.map((v) => v.design) as [FrameNode, FrameNode];

  test('the wine paper: error surface and line, space.4 inside, space.2 between heading and list', () => {
    expect(rest).toMatchObject({
      width: 478,
      fill: { token: 'color.error-surface' },
      stroke: { paint: { token: 'color.error' } },
    });
    expect(rest.layout?.padding[0].token).toBe('space.4');
    expect(rest.layout?.gap.token).toBe('space.2');
    expect(focus.halo?.paint.token).toBe('color.surface');
  });

  test('the heading: the X and the title at h3 size; each error a link after its disc', () => {
    const [heading, list] = rest.children as [FrameNode, FrameNode];
    expect((heading.children[0] as FrameNode).width).toBeCloseTo(32.4);
    expect((heading.children[1] as TextNode).style).toMatchObject({
      size: 24,
      typography: 'typography.ui-h3-bold',
    });
    expect((heading.children[1] as TextNode).style.lineHeight).toBeCloseTo(29 / 24, 5);
    expect(list.children).toHaveLength(3);
    const item = list.children[0] as FrameNode;
    expect((item.children[0] as FrameNode).children[0]).toMatchObject({ kind: 'ellipse' });
    expect((item.children[1] as TextNode).style).toMatchObject({
      underline: true,
      weight: 700,
      color: { token: 'color.error' },
    });
  });

  test('the HTML: role alert, links, the focus ring', () => {
    expect(errorSummaryComponent.reference('error-summary', ['default'])).toContain(
      '<a href="#field-0">',
    );
    expect(errorSummaryComponent.reference('error-summary', ['focus'])).toContain('outline-offset');
  });
});
