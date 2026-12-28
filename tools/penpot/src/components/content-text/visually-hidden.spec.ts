import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { visuallyHiddenComponent, visuallyHiddenSet } from './visually-hidden.ts';

describe('visuallyHiddenSet', async () => {
  const { theme } = await feitioFixture();
  const [rendered, annotated] = visuallyHiddenSet(theme).variants.map(
    (v) => v.design as FrameNode,
  ) as [FrameNode, FrameNode];

  test('rendered: a 1×1 clipping board, its words invisible', () => {
    expect(rendered).toMatchObject({ width: 1, height: 1, clip: true });
    expect(rendered.children[0]).toMatchObject({ opacity: 0, text: 'Edit weekly backup' });
  });

  test('annotated: a dashed note for the designer, with no HTML', () => {
    expect(annotated.stroke?.style).toBe('dashed');
    expect(visuallyHiddenComponent.reference('visually-hidden', ['annotated'])).toBeUndefined();
    expect(visuallyHiddenComponent.reference('visually-hidden', ['rendered'])).toContain(
      'feitio-visually-hidden',
    );
  });
});
