import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../../test-support/feitio-fixture.ts';
import { frame, px, text } from '../../feitio/calculations/build.ts';
import type { ComponentSet } from '../../feitio/data/component-set.ts';
import type { ShapeContext } from '../../penpot/data/shape.ts';
import { componentKey, componentPage } from './component-page.ts';

describe('componentPage', async () => {
  const { theme } = await feitioFixture();
  const style = theme.text('ui-small-bold', 'text');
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
    fontIds: new Map([
      ['Alegreya Sans', 'custom-1'],
      ['Alegreya', 'custom-2'],
    ]),
    shapeId: (path) => path.join('/'),
    shapeIdIn: (_, path) => path.join('/'),
    component: (key) => ({
      id: `component:${key}`,
      fileId: 'f',
      mainPath: ['component', ...key.split('/')],
    }),
  };
  const note = frame('when', 'When to use', [text('t', 'Often.', style)], { h: 'fix', width: 300 });
  const { page, components } = componentPage(
    { id: 'p', key: 'Chip', name: 'Chip', family: 'Feitio · Things', lede: 'A chip.' },
    [set],
    [note],
    theme,
    (t) => t.length * 8,
    ctx,
  );
  const byId = new Map(page.shapes.map((s) => [s.id, s]));

  test('a component key is the set and the values of its properties', () => {
    expect(componentKey(set, ['small', 'ink'])).toBe('chip/small-ink');
  });

  test('the name and its line at the top, the set below, the notes on the right', () => {
    expect(page).toMatchObject({ id: 'p', name: 'Chip' });
    const header = byId.get('page/Chip/header');
    const board = byId.get('component/chip');
    const notes = byId.get('page/Chip/notes/when');
    expect(board?.y as number).toBeGreaterThan((header?.y as number) + (header?.height as number));
    expect(notes?.x as number).toBeGreaterThanOrEqual(720);
    expect(board).toMatchObject({
      isVariantContainer: true,
      layoutWrapType: 'wrap',
      shapes: ['component/chip/large-ink', 'component/chip/small-ink'],
    });
  });

  test('each variant is the main instance of its component, named after its properties', () => {
    expect(byId.get('component/chip/large-ink')).toMatchObject({
      componentId: 'component:chip/large-ink',
      mainInstance: true,
      variantId: 'component/chip',
      variantName: 'large, ink',
    });
    expect(components[1]).toEqual({
      id: 'component:chip/large-ink',
      name: 'Chip',
      path: '',
      mainInstanceId: 'component/chip/large-ink',
      mainInstancePage: 'p',
      variantId: 'component/chip',
      variantProperties: [
        { name: 'Size', value: 'large' },
        { name: 'Tone', value: 'ink' },
      ],
    });
  });

  test('a page without a line or notes', () => {
    const bare = componentPage(
      { id: 'q', key: 'Chip', name: 'Chip', family: 'F', lede: '' },
      [],
      [],
      theme,
      (t) => t.length,
      ctx,
    );
    expect(bare.page.shapes.length).toBeGreaterThan(0);
    expect(bare.components).toEqual([]);
  });
});
