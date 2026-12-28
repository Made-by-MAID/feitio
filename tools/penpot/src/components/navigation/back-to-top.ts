import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { button } from './parts.ts';

/**
 * BackToTop: a small button on lifted paper, the arrow up before "Top", once half a screen has scrolled;
 * shown, and with the keyboard on it. Near the top it is hidden, and nothing is drawn.
 */
export function backToTopSet(theme: Theme, up: Icon): ComponentSet {
  const variants = ['default', 'focus'].map((state) => ({
    props: [state],
    design: { ...button(theme, { word: 'Top', icon: up, state, lifted: true }), name: 'BackToTop' },
  }));
  return { key: 'back-to-top', name: 'BackToTop', properties: ['State'], variants, width: 400 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function backToTopMarkup([state]: readonly string[]): string {
  const focus = state === 'focus' ? `; ${focusStyle}` : '';
  return `<a class="feitio-button feitio-back-to-top" data-ref data-size="small" data-visible href="#" style="position: static; margin: 0${focus}">${iconMarkup('chevron-down')}Top</a>`;
}

function backToTopSets(kit: Kit) {
  return [backToTopSet(kit.theme, kit.icon('chevron-up'))];
}

function backToTopReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'back-to-top' ? backToTopMarkup(props) : undefined;
}

export const backToTopComponent: ComponentDefinition = {
  name: 'BackToTop',
  sets: backToTopSets,
  reference: backToTopReference,
};
