import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { box, choice } from './checkbox.ts';
import { errorMessage, hint } from './field.ts';

/**
 * A titled group, as Feitio's fieldset lays it out: the legend, the hint and the group space-3 apart,
 * and the group's error space-2 under it (its margin pulls it back from space-3).
 */
export function fieldsetDesign(
  theme: Theme,
  close: Icon,
  parts: { legend: string; hint?: string; group: FrameNode; error?: string },
): FrameNode {
  const apart = theme.num('space.3').value;
  const near = theme.num('space.2').value;
  const children: DesignNode[] = [
    text('legend', parts.legend, theme.text('ui-small-bold', 'text')),
    ...(parts.hint ? [{ ...hint(theme, parts.hint), margin: [apart, 0, 0, 0] as const }] : []),
    { ...parts.group, margin: [apart, 0, 0, 0] as const },
    ...(parts.error
      ? [{ ...errorMessage(theme, close, parts.error), margin: [near, 0, 0, 0] as const }]
      : []),
  ];
  return frame('fieldset', 'Fieldset', children, {
    h: 'fix',
    width: 320,
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
  });
}

/** The options of a group, one under the other, space-2 apart. */
export function choices(theme: Theme, items: FrameNode[]): FrameNode {
  return frame('choices', 'choices', items, {
    layout: flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)]),
  });
}

function fieldset(theme: Theme, close: Icon, withHint: boolean, withError: boolean): FrameNode {
  const group = choices(theme, [
    { ...choice(theme, box(theme, false, 'default'), 'Discord', false), key: 'discord' },
    { ...choice(theme, box(theme, false, 'default'), 'Email', false), key: 'email' },
  ]);
  return fieldsetDesign(theme, close, {
    legend: 'Notify by',
    ...(withHint ? { hint: 'Pick one or both' } : {}),
    group,
    ...(withError ? { error: 'Pick at least one' } : {}),
  });
}

/** Fieldset: the question over a group (here two checkboxes), with a hint or not, with the group's error or not. */
export function fieldsetSet(theme: Theme, close: Icon): ComponentSet {
  const variants = ['no', 'yes'].flatMap((withHint) =>
    ['no', 'yes'].map((withError) => ({
      props: [withHint, withError],
      design: fieldset(theme, close, withHint === 'yes', withError === 'yes'),
    })),
  );
  return { key: 'fieldset', name: 'Fieldset', properties: ['Hint', 'Error'], variants, width: 760 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

/** A fieldset as Feitio writes it around a group's markup. */
export function fieldsetMarkup(
  legend: string,
  inner: string,
  options: { hint?: string; error?: string; disabled?: boolean } = {},
): string {
  const hintHtml = options.hint ? `<span class="feitio-hint">${options.hint}</span>` : '';
  const error = options.error
    ? `<span class="feitio-error-message">${iconMarkup('close')}${options.error}</span>`
    : '';
  const attrs = `${options.error ? ' aria-invalid="true"' : ''}${options.disabled ? ' disabled' : ''}`;
  return `<fieldset class="feitio-fieldset" data-ref style="width: 320px"${attrs}><legend class="feitio-label">${legend}</legend>${hintHtml}${inner}${error}</fieldset>`;
}

function checkboxGroupMarkup([withHint, withError]: readonly string[]): string {
  const inner =
    '<div class="feitio-choices"><label class="feitio-choice"><input type="checkbox">Discord</label><label class="feitio-choice"><input type="checkbox">Email</label></div>';
  return fieldsetMarkup('Notify by', inner, {
    ...(withHint === 'yes' ? { hint: 'Pick one or both' } : {}),
    ...(withError === 'yes' ? { error: 'Pick at least one' } : {}),
  });
}

function fieldsetSets(kit: Kit) {
  return [fieldsetSet(kit.theme, kit.icon('close'))];
}

function fieldsetReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'fieldset' ? checkboxGroupMarkup(props) : undefined;
}

export const fieldsetComponent: ComponentDefinition = {
  name: 'Fieldset',
  sets: fieldsetSets,
  reference: fieldsetReference,
};
