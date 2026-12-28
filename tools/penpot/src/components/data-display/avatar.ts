import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { restyled, round } from './parts.ts';

/** Each size: the box in the CSS (space tokens scaled) and the initials' size. */
function measures(theme: Theme, size: string): { box: number; letters: number } {
  const small = theme.num('font-size.small').value;
  if (size === 'small') return { box: theme.num('space.3').value * 1.75, letters: small * 0.75 };
  if (size === 'large') {
    return { box: theme.num('space.6').value * 0.875, letters: theme.num('font-size.body').value };
  }
  return { box: theme.num('space.5').value, letters: small };
}

function avatar(theme: Theme, variant: string, size: string): FrameNode {
  const { box, letters } = measures(theme, size);
  const ink = variant === 'ink';
  const inside = box - 2 * theme.num('border.width').value;
  const initials = text(
    'initials',
    variant === 'system' ? '·' : variant === 'ink' ? 'M' : 'HA',
    restyled(theme, 'ui-small-bold', ink ? 'surface' : 'text', {
      weight: theme.num('font-weight.heavy').value,
      size: letters,
      lineHeight: 1,
    }),
  );
  return frame('avatar', 'Avatar', [initials], {
    h: 'fix',
    v: 'fix',
    width: inside,
    height: inside,
    layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
      align: 'center',
      justify: 'center',
    }),
    fill: theme.color(ink ? 'text' : 'surface-raised'),
    stroke: line(theme, theme.color('text'), variant === 'system' ? 'dashed' : 'solid'),
    radius: round(inside / 2),
    clip: true,
  });
}

/** Avatar: a round seal with the initials: a person, MAID's dark seal (ink) or a routine (system, dashed); 28, 40 and 56. */
export function avatarSet(theme: Theme): ComponentSet {
  const variants = ['default', 'ink', 'system'].flatMap((variant) =>
    ['small', 'medium', 'large'].map((size) => ({
      props: [variant, size],
      design: avatar(theme, variant, size),
    })),
  );
  return { key: 'avatar', name: 'Avatar', properties: ['Variant', 'Size'], variants, width: 520 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function avatarMarkup([variant, size]: readonly string[]): string {
  const attrs = [
    size === 'medium' ? '' : ` data-size="${size}"`,
    variant === 'default' ? '' : ` data-variant="${variant}"`,
  ].join('');
  const letters = variant === 'system' ? '·' : variant === 'ink' ? 'M' : 'HA';
  return `<span class="feitio-avatar" data-ref${attrs} role="img" aria-label="Henrique Artur"><span class="initials">${letters}</span></span>`;
}

function avatarSets(kit: Kit) {
  return [avatarSet(kit.theme)];
}

function avatarReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'avatar' ? avatarMarkup(props) : undefined;
}

export const avatarComponent: ComponentDefinition = {
  name: 'Avatar',
  sets: avatarSets,
  reference: avatarReference,
};
