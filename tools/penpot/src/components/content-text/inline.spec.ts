import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { inlineComponent, inlineSet } from './inline.ts';

describe('inlineSet', async () => {
  const { theme } = await feitioFixture();
  const set = inlineSet(theme);
  const find = (...props: string[]) =>
    set.variants.find((v) => v.props.join() === props.join())?.design as FrameNode;

  test('wrapping, centred on the line, the same gap between lines', () => {
    expect(find('5', 'start').layout).toMatchObject({
      wrap: true,
      align: 'center',
      gap: { token: 'space.5' },
      crossGap: { token: 'space.5' },
    });
  });

  test('spread apart or at the end, on one line', () => {
    expect(find('3', 'between').layout?.justify).toBe('space-between');
    expect(find('3', 'end').children).toHaveLength(3);
    expect(inlineComponent.reference('inline', ['3', 'end'])).toContain('data-justify="end"');
  });
});
