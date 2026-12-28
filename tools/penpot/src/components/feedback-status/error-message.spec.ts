import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { errorMessageComponent, errorMessageSet } from './error-message.ts';

describe('errorMessageSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = errorMessageSet(theme, icons.get('close') as Icon);

  test('the X at Feitio’s icon size and the words, bold, in wine, space.1 apart', () => {
    expect(set.variants.map((v) => v.props[0])).toEqual(['short', 'long']);
    const message = set.variants[0]?.design as FrameNode;
    const [icon, words] = message.children as [FrameNode, TextNode];
    expect(icon).toMatchObject({ instanceOf: 'icon/close', width: 21.6 });
    expect(words.style).toMatchObject({
      typography: 'typography.ui-small-bold',
      color: { token: 'color.error' },
    });
    expect(message.layout?.gap.token).toBe('space.1');
  });

  test('the HTML', () => {
    expect(errorMessageComponent.reference('error-message', ['long'])).toContain(
      'class="feitio-error-message"',
    );
    expect(errorMessageComponent.reference('error-message', [])).toContain('valid email');
  });
});
