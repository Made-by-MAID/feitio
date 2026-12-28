import type { ComponentSet } from '../data/component-set.ts';
import type { Icon } from '../data/icon.ts';
import { iconDesign } from './icon-design.ts';
import type { Theme } from './make-theme.ts';

/** Icon: Feitio's hand-drawn icons at 24px in the text colour, one variant per icon, so a copy can swap its icon. */
export function iconSet(theme: Theme, icons: readonly Icon[]): ComponentSet {
  const variants = icons.map((icon) => ({
    props: [icon.name],
    design: iconDesign(icon, 24, theme.color('text')),
  }));
  return { key: 'icon', name: 'Icon', properties: ['Name'], variants, width: 760 };
}
