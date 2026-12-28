import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { dividerComponent, dividerSet } from './divider.ts';

describe('dividerSet', async () => {
  const { theme } = await feitioFixture();
  const set = dividerSet(theme);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('a hairline as thick as the border, in the line colour or in ink, lying or standing', () => {
    expect(find('horizontal', 'line')).toMatchObject({
      width: 320,
      height: 1,
      fill: { token: 'color.line' },
    });
    expect(find('vertical', 'ink')).toMatchObject({
      width: 1,
      height: 20,
      fill: { token: 'color.text' },
    });
  });

  test('the HTML: an hr with its tone and orientation', () => {
    expect(dividerComponent.reference('divider', ['vertical', 'ink'])).toBe(
      '<hr class="feitio-divider" data-ref data-tone="ink" aria-orientation="vertical">',
    );
  });
});
