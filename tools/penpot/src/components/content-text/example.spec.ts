import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { exampleComponent, exampleSet } from './example.ts';

describe('exampleSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = exampleSet(theme, {
    check: icons.get('check') as Icon,
    chevronRight: icons.get('chevron-right') as Icon,
    chevronDown: icons.get('chevron-down') as Icon,
  });
  const find = (state: string) =>
    set.variants.find((v) => v.props[0] === state)?.design as FrameNode;
  const about = (state: string) => find(state).children[2] as FrameNode;

  test('the live part, a hairline, the about part, inside the line', () => {
    expect(find('closed')).toMatchObject({
      width: 558,
      stroke: { paint: { token: 'color.line' } },
    });
    expect(about('closed').children).toHaveLength(3);
  });

  test('focused: the ring on the summary; open: the chevron down and the CodeBlock', () => {
    expect((about('focus').children[2] as FrameNode).shadows).toHaveLength(1);
    const open = about('open');
    expect(((open.children[2] as FrameNode).children[0] as FrameNode).instanceOf).toBe(
      'icon/chevron-down',
    );
    expect((open.children[3] as FrameNode).name).toBe('CodeBlock');
    expect(exampleComponent.reference('example', ['open'])).toContain('<details open>');
    expect(exampleComponent.reference('example', ['focus'])).toContain('outline-offset');
  });
});
