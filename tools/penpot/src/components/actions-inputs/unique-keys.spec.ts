import { describe, expect, test } from 'bun:test';
import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { DesignNode } from '../../modules/design/data/node.ts';
import { definitions } from './index.ts';

/** The paths under a node whose children share a key: Penpot would get one shape id twice. */
function repeatedKeys(node: DesignNode, path: string): string[] {
  if (node.kind !== 'frame') return [];
  const keys = node.children.map((c) => c.key);
  const here = keys.some((k, i) => keys.indexOf(k) !== i) ? [path] : [];
  return [...here, ...node.children.flatMap((c) => repeatedKeys(c, `${path}/${c.key}`))];
}

describe('Actions & Inputs designs', async () => {
  const { theme, icons } = await feitioFixture();
  const kit = {
    theme,
    icons: [...icons.values()],
    icon: (name: string) => icons.get(name) as NonNullable<ReturnType<typeof icons.get>>,
  };

  test('no two children of a board share a key', () => {
    const repeated = definitions.flatMap((d) =>
      d
        .sets(kit)
        .flatMap((set) =>
          set.variants.flatMap((v) => repeatedKeys(v.design, `${set.key}/${v.props.join()}`)),
        ),
    );
    expect(repeated).toEqual([]);
  });
});
