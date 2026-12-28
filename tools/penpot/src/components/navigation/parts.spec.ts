import { describe, expect, test } from 'bun:test';
import type { TextNode } from '../../modules/design/data/node.ts';
import { button, clear, focusRing, insetRing, outlineRing, restyle, rule } from './parts.ts';
import { testKit } from './test-kit.ts';

describe('the shared parts', async () => {
  const { theme, icon } = await testKit();

  test('the focus rings: a halo and an accent spread, two outer lines, or a line inside', () => {
    const ring = focusRing(theme, 1);
    expect(ring.halo?.width.value).toBe(4);
    expect(ring.shadows?.[0]?.value.spread).toBe(7);
    const outline = outlineRing(theme, 1);
    expect(outline.stroke?.paint.token).toBe('color.surface');
    expect(outline.halo).toMatchObject({ paint: { token: 'color.accent' }, width: { value: 7 } });
    expect(outlineRing(theme).halo?.width.value).toBe(6);
    expect(insetRing(theme).stroke).toMatchObject({
      align: 'inner',
      width: { token: 'focus.width' },
    });
  });

  test('a rule, a clear line and a restyled text', () => {
    expect(rule(theme, 'line')).toMatchObject({ height: 1, fill: { token: 'color.line' } });
    expect(clear().value.opacity).toBe(0);
    const style = restyle(theme.text('ui-small', 'text'), { weight: 800 });
    expect(style).toMatchObject({ weight: 800, typography: undefined });
  });

  test('the button: small by default, its variants and states', () => {
    const small = button(theme, { word: 'Menu', icon: icon('menu'), iconAfter: true });
    expect(small.layout?.gap.token).toBe('space.1');
    expect((small.children[0] as TextNode).text).toBe('Menu');
    const primary = button(theme, {
      word: 'Pause',
      variant: 'primary',
      size: 'medium',
      fill: true,
    });
    expect(primary).toMatchObject({ h: 'fill', fill: { token: 'color.accent' }, minH: 42 });
    const disabled = button(theme, { word: 'Delete', state: 'disabled' });
    expect(disabled.stroke?.style).toBe('dashed');
    expect((disabled.children[0] as TextNode).style.color.token).toBe('color.text-soft');
    expect(button(theme, { word: 'Save', state: 'hover' }).shadows?.[0]?.token).toBe('shadow.lift');
    expect(button(theme, { word: 'Save', state: 'focus' }).halo).toBeDefined();
    const liftedFocus = button(theme, { word: 'Top', lifted: true, state: 'focus' });
    expect(liftedFocus.halo).toBeUndefined();
    expect(liftedFocus.shadows?.map((s) => s.token)).toEqual([undefined, undefined, 'shadow.lift']);
  });
});
