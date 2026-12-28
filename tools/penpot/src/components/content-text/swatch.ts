import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { frame, line, px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

/** Every colour role a Swatch can show (Swatch.astro's list). */
export const roles = [
  'surface',
  'surface-raised',
  'surface-top',
  'text',
  'text-soft',
  'accent',
  'accent-strong',
  'on-accent',
  'line',
  'shadow',
  'ok',
  'ok-surface',
  'warn',
  'warn-surface',
  'error',
  'error-surface',
];

/** A 1em square in body text (20px with its line), the role's colour inside an ink line, corners of 3px (a literal in the CSS). */
function swatch(theme: Theme, role: string): FrameNode {
  const side = theme.num('font-size.body').value - 2 * theme.num('border.width').value;
  return frame('swatch', 'Swatch', [], {
    h: 'fix',
    v: 'fix',
    width: side,
    height: side,
    fill: theme.color(role),
    stroke: line(theme, theme.color('text')),
    radius: [px(3), px(3), px(3), px(3)],
  });
}

/** Swatch: a sample of one of Feitio's colour roles, with the ink line around it; it follows the theme. */
export function swatchSet(theme: Theme): ComponentSet {
  const variants = roles.map((role) => ({ props: [role], design: swatch(theme, role) }));
  return { key: 'swatch', name: 'Swatch', properties: ['Role'], variants, width: 640 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function swatchMarkup([role = 'accent']: readonly string[]): string {
  return `<span class="feitio-swatch" data-ref data-role="${role}"></span>`;
}

function swatchSets(kit: Kit) {
  return [swatchSet(kit.theme)];
}

function swatchReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'swatch' ? swatchMarkup(props) : undefined;
}

export const swatchComponent: ComponentDefinition = {
  name: 'Swatch',
  sets: swatchSets,
  reference: swatchReference,
};
