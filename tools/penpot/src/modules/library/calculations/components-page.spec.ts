import { describe, expect, test } from 'bun:test';
import { frame, px, text } from '../../feitio/calculations/build.ts';
import { makeTheme } from '../../feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../feitio/data/component-set.ts';
import type { ShapeContext } from '../../penpot/data/shape.ts';
import type { Resolved } from '../../tokens/calculations/resolve-tokens.ts';
import { componentKey, componentsPage } from './components-page.ts';

const theme = makeTheme(
  new Map<string, Resolved>([
    ['color.text', { kind: 'color', value: { hex: '#111111', opacity: 1 } }],
    [
      'typography.h2',
      {
        kind: 'typography',
        value: { family: 'Sans', size: 32, weight: 700, lineHeight: 1, letterSpacing: 0 },
      },
    ],
  ]),
);
const style = theme.text('h2', 'text');
const chip = (word: string) =>
  frame('chip', 'Chip', [text('w', word, style)], {
    layout: {
      dir: 'row',
      gap: px(0),
      padding: [px(0), px(0), px(0), px(0)],
      align: 'start',
      justify: 'start',
    },
  });
const set: ComponentSet = {
  key: 'chip',
  name: 'Chip',
  properties: ['Size', 'Tone'],
  variants: [
    { props: ['small', 'ink'], design: chip('a') },
    { props: ['large', 'ink'], design: chip('bb') },
  ],
  width: 400,
};
const ctx: ShapeContext = {
  fileId: 'f',
  fontIds: new Map([['Sans', 'custom-1']]),
  shapeId: (path) => path.join('/'),
  component: (key) => ({ id: `component:${key}`, mainPath: [] }),
};

describe('componentsPage', () => {
  const { page, components } = componentsPage([set], (t) => t.length * 10, ctx, 'page-1');
  const byId = new Map(page.shapes.map((s) => [s.id, s]));

  test('a component key is the set and the values of its properties', () => {
    expect(componentKey(set, ['small', 'ink'])).toBe('chip/small-ink');
  });

  test('a variant board that wraps its variants (Penpot shows its name above it)', () => {
    expect(byId.get('components/chip-title')).toBeUndefined();
    expect(byId.get('components/chip')).toMatchObject({
      isVariantContainer: true,
      layoutWrapType: 'wrap',
      shapes: ['components/chip/large-ink', 'components/chip/small-ink'],
      y: 0,
    });
  });

  test('each variant is the main instance of its component, named after its properties', () => {
    expect(byId.get('components/chip/large-ink')).toMatchObject({
      parentId: 'components/chip',
      componentId: 'component:chip/large-ink',
      mainInstance: true,
      variantId: 'components/chip',
      variantName: 'large, ink',
      layoutItemHSizing: 'auto',
    });
    expect(components[1]).toEqual({
      id: 'component:chip/large-ink',
      name: 'Chip',
      path: '',
      mainInstanceId: 'components/chip/large-ink',
      mainInstancePage: 'page-1',
      variantId: 'components/chip',
      variantProperties: [
        { name: 'Size', value: 'large' },
        { name: 'Tone', value: 'ink' },
      ],
    });
    expect(page.name).toBe('Components');
  });
});
