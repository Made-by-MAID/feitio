import { feitioFixture } from '../../../test-support/feitio-fixture.ts';
import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

/** Feitio's day theme and icons as a component's kit, for the specs of this folder and the overlays'. */
export async function testKit(): Promise<Kit> {
  const { theme, icons } = await feitioFixture();
  return {
    theme,
    icons: [...icons.values()],
    icon(name: string) {
      const found = icons.get(name);
      if (!found) throw new Error(name);
      return found;
    },
  };
}

/** A variant's design by its properties. */
export function variant(set: ComponentSet, ...props: string[]): FrameNode {
  const found = set.variants.find((v) => v.props.join() === props.join());
  if (!found) throw new Error(props.join());
  return found.design;
}

/** A child of a board by its key, at any depth. */
export function child(node: FrameNode, key: string): FrameNode {
  const queue = [...node.children];
  while (queue.length) {
    const next = queue.shift();
    if (next?.key === key) return next as FrameNode;
    if (next?.kind === 'frame') queue.push(...next.children);
  }
  throw new Error(key);
}

/** Every variant's reference markup of a component, by set. */
export function references(definition: ComponentDefinition, kit: Kit): string[] {
  return definition
    .sets(kit)
    .flatMap((set) => set.variants.map((v) => definition.reference(set.key, v.props) ?? ''));
}
