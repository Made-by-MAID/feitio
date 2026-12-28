import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';

/** Icon: Feitio's hand-drawn icons at 24px in the text colour, one variant per icon, so a copy can swap its icon. */
export function iconSet(theme: Theme, icons: readonly Icon[]): ComponentSet {
  const variants = icons.map((icon) => ({
    props: [icon.name],
    design: iconDesign(icon, 24, theme.color('text')),
  }));
  return { key: 'icon', name: 'Icon', properties: ['Name'], variants, width: 760 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function iconSampleMarkup([name = '']: readonly string[]): string {
  return `<span data-ref style="display: inline-block; width: 24px; height: 24px; line-height: 0; color: var(--feitio-color-text)">${iconMarkup(name, 'width: 24px; height: 24px; vertical-align: top')}</span>`;
}

function iconSets(kit: Kit) {
  return [iconSet(kit.theme, kit.icons)];
}

function iconReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'icon' ? iconSampleMarkup(props) : undefined;
}

export const iconComponent: ComponentDefinition = {
  name: 'Icon',
  sets: iconSets,
  reference: iconReference,
};
