import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../test-support/feitio-fixture.ts';
import { libraryFiles } from '../modules/catalog/data/library-files.ts';
import { definitionsByFile } from './index.ts';

describe('the component definitions', async () => {
  const { theme, icons } = await feitioFixture();
  const kit = {
    theme,
    icons: [...icons.values()],
    icon: (name: string) => {
      const found = icons.get(name);
      if (!found) throw new Error(name);
      return found;
    },
  };

  for (const file of libraryFiles) {
    const definitions = definitionsByFile[file.slug] ?? [];
    test(`${file.name}: each component belongs to the file, with unique set keys and a variant per combination`, () => {
      for (const definition of definitions) {
        expect(file.components).toContain(definition.name);
        const sets = definition.sets(kit);
        expect(sets.length).toBeGreaterThan(0);
        for (const set of sets) {
          const combos = set.variants.map((v) => v.props.join('|'));
          expect(new Set(combos).size).toBe(combos.length);
          for (const v of set.variants) expect(v.props.length).toBe(set.properties.length);
          // The reference answers for its own sets (or knowingly not), and never for another's.
          for (const v of set.variants) definition.reference(set.key, v.props);
          expect(definition.reference('no-such-set', [])).toBeUndefined();
        }
      }
    });
  }

  test('no two components anywhere share a set key', () => {
    const keys = libraryFiles.flatMap((f) =>
      (definitionsByFile[f.slug] ?? []).flatMap((d) => d.sets(kit).map((s) => s.key)),
    );
    expect(new Set(keys).size).toBe(keys.length);
  });
});
