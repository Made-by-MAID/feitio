import { describe, expect, test } from 'bun:test';
import { appShellComponent, appShellSet } from './app-shell.ts';
import { child, references, testKit, variant } from './test-kit.ts';

describe('AppShell', async () => {
  const kit = await testKit();
  const set = appShellSet(kit.theme, kit);

  test('wide: the header over the navigation column and the main area, an ink line under the header', () => {
    const wide = variant(set, 'wide');
    expect(wide).toMatchObject({ width: 1024, height: 600, fill: { token: 'color.surface' } });
    expect(child(wide, 'header-rule').fill?.token).toBe('color.text');
    expect(child(wide, 'nav').width).toBe(240);
    expect(child(wide, 'column-rule').fill?.token).toBe('color.line');
    expect(child(wide, 'main').layout?.padding[0].token).toBe('space.5');
    expect(() => child(wide, 'menu')).toThrow();
  });

  test('narrow: the Menu in the header, no column; the BackToTop keeps its place, hidden', () => {
    const narrow = variant(set, 'narrow');
    expect(child(narrow, 'menu')).toBeDefined();
    expect(() => child(narrow, 'nav')).toThrow();
    expect(child(narrow, 'main').layout?.padding[0].token).toBe('space.4');
    expect(child(narrow, 'back-to-top').opacity).toBe(0);
    expect(references(appShellComponent, kit)[0]).toContain('feitio-app-nav');
  });
});
