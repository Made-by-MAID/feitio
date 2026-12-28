import { describe, expect, test } from 'bun:test';
import { buildTokenLibrary } from './build-token-library.ts';

const base = {
  space: { $type: 'dimension', '1': { $value: { value: 0.25, unit: 'rem' } } },
  duration: { $type: 'duration', place: { $value: { value: 260, unit: 'ms' } } },
};
const day = {
  color: { $type: 'color', text: { $value: { colorSpace: 'oklch', components: [0, 0, 0] } } },
};
const night = {
  color: { $type: 'color', text: { $value: { colorSpace: 'oklch', components: [1, 0, 0] } } },
};
const baseCss = '@layer feitio.base { :root { --feitio-control-min-size: 44px; } }';

describe('buildTokenLibrary', () => {
  const library = buildTokenLibrary({
    base,
    themes: [
      { name: 'casa', mode: 'day', file: day },
      { name: 'casa', mode: 'night', file: night },
    ],
    baseCss,
  });

  test('one base set (tokens, control sizes, typographies) and one set per theme and mode', () => {
    expect(library.sets.map((s) => s.name)).toEqual(['base', 'casa/day', 'casa/night']);
    const baseNames = library.sets[0]?.tokens.map((t) => t.name);
    expect(baseNames).toContain('space.1');
    expect(baseNames).toContain('control.min-size');
    expect(baseNames).toContain('typography.body');
    expect(baseNames).not.toContain('duration.place');
    expect(library.sets[2]?.tokens).toEqual([
      { name: 'color.text', type: 'color', value: '#ffffff', description: '' },
    ]);
  });

  test('a theme per mode, grouped by theme, each turning on the base and its own colours', () => {
    expect(library.themes).toEqual([
      { group: 'casa', name: 'day', sets: ['base', 'casa/day'] },
      { group: 'casa', name: 'night', sets: ['base', 'casa/night'] },
    ]);
  });

  test("Feitio's own typography tokens win over the toolkit's of the same name", () => {
    const withType = {
      ...base,
      typography: {
        $type: 'typography',
        body: { $value: { fontFamily: '{font.ui}', fontSize: '1rem', fontWeight: 500 } },
      },
    };
    const lib = buildTokenLibrary({ base: withType, themes: [], baseCss });
    const bodies = lib.sets[0]?.tokens.filter((t) => t.name === 'typography.body') ?? [];
    expect(bodies).toHaveLength(1);
    expect(bodies[0]?.value).toMatchObject({ fontFamily: ['{font.ui}'] });
    expect(lib.sets[0]?.tokens.map((t) => t.name)).toContain('typography.tag');
  });
});
