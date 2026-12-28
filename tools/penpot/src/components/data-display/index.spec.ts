import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { DesignNode } from '../../modules/design/data/node.ts';
import { definitions } from './index.ts';

/** Every key that two siblings share: a shape's id is made from its path of keys, so there must be none. */
function sharedKeys(node: DesignNode, path: string): string[] {
  if (node.kind !== 'frame') return [];
  const keys = node.children.map((c) => c.key);
  const twice = keys.filter((k, i) => keys.indexOf(k) !== i).map((k) => `${path}/${k}`);
  return [...twice, ...node.children.flatMap((c) => sharedKeys(c, `${path}/${c.key}`))];
}

describe('the data display designs', async () => {
  const { theme, icons } = await feitioFixture();
  const kit = {
    theme,
    icons: [...icons.values()],
    icon: (name: string) => icons.get(name) as never,
  };

  test('no two siblings share a key, in any variant', () => {
    const shared = definitions.flatMap((d) =>
      d
        .sets(kit)
        .flatMap((set) =>
          set.variants.flatMap((v) => sharedKeys(v.design, `${set.key}:${v.props.join(',')}`)),
        ),
    );
    expect(shared).toEqual([]);
  });
});
