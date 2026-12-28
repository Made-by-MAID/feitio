import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { fieldComponent, fieldSet } from './field.ts';
import { textInputComponent, textInputSet } from './text-input.ts';

describe('textInputSet', async () => {
  const { theme } = await feitioFixture();
  const set = textInputSet(theme);
  const find = (width: string, state: string) =>
    set.variants.find((v) => v.props.join() === `${width},${state}`)?.design as FrameNode;

  test('every width and state: 36 boxes keeping the least height', () => {
    expect(set.properties).toEqual(['Width', 'State']);
    expect(set.variants).toHaveLength(36);
    expect(find('full', 'filled')).toMatchObject({
      width: 318,
      minH: 42,
      stroke: { paint: { token: 'color.text' } },
    });
  });

  test('a width in characters: the CSS ch count plus the insets, less the line', () => {
    expect(find('4', 'filled').width).toBeCloseTo(4 * 0.525 * 20 + 2 * theme.num('space.3').value);
  });

  test('placeholder and disabled in soft ink, typed value in ink', () => {
    const ink = (state: string) => (find('full', state).children[0] as TextNode).style.color.token;
    expect(ink('empty')).toBe('color.text-soft');
    expect(ink('filled')).toBe('color.text');
    expect(ink('disabled')).toBe('color.text-soft');
  });

  test('hover in the strong accent, error in wine, focus with the ring, disabled raised and dashed', () => {
    expect(find('full', 'hover').stroke?.paint.token).toBe('color.accent-strong');
    expect(find('full', 'error').stroke?.paint.token).toBe('color.error');
    expect(find('full', 'focus').shadows?.[0]?.value.spread).toBe(7);
    expect(find('full', 'disabled')).toMatchObject({
      fill: { token: 'color.surface-raised' },
      stroke: { style: 'dashed' },
    });
  });

  test('the markup: placeholder when empty, value when filled, the width in characters', () => {
    expect(textInputComponent.reference('text-input', ['full', 'empty'])).toContain(
      'placeholder="you@example.com"',
    );
    expect(textInputComponent.reference('text-input', ['10', 'hover'])).toContain(
      'data-width="10" value="01310-100" style="border-color',
    );
  });
});

describe('fieldSet', async () => {
  const { theme, icons } = await feitioFixture();
  const set = fieldSet(theme, icons.get('close') as Icon);

  test('label, hint, the control and the error, at space-1', () => {
    const full = set.variants[3]?.design as FrameNode;
    expect(full.layout?.gap.token).toBe('space.1');
    expect(full.children.map((c) => c.key)).toEqual(['label', 'hint', 'text-input', 'error']);
    expect((full.children[2] as FrameNode).stroke?.paint.token).toBe('color.error');
    expect((set.variants[0] as { design: FrameNode }).design.children).toHaveLength(2);
  });

  test('the markup carries the hint and the error message', () => {
    const html = fieldComponent.reference('field', ['yes', 'yes']) ?? '';
    expect(html).toContain('feitio-hint');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('feitio-error-message');
  });
});
