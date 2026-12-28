import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { choice } from './checkbox.ts';
import { choices, fieldsetDesign, fieldsetMarkup } from './fieldset.ts';
import { radioCardMarkup, radioCardSet } from './radio-card.ts';
import { radio } from './radio-control.ts';

const options = ['Normal', 'High', 'Urgent'];
const states = ['none', 'chosen', 'focus', 'error', 'disabled'] as const;

/** The option the state chooses: the second, except when nothing is chosen yet (or wrong for it). */
function chosenIndex(state: string): number {
  return state === 'none' || state === 'error' ? -1 : 1;
}

/** What one radio shows: the focus on the chosen one, the last one disabled; the rest at rest. */
function controlState(state: string, i: number): string {
  if (state === 'focus' && i === chosenIndex(state)) return 'focus';
  return state === 'disabled' && i === 2 ? 'disabled' : 'default';
}

function radios(theme: Theme, close: Icon, state: string): FrameNode {
  const chosen = chosenIndex(state);
  const group = choices(
    theme,
    options.map((option, i) => ({
      ...choice(
        theme,
        radio(theme, i === chosen, controlState(state, i)),
        option,
        state === 'disabled' && i === 2,
      ),
      key: option.toLowerCase(),
    })),
  );
  return {
    ...fieldsetDesign(theme, close, {
      legend: 'Priority',
      group,
      ...(state === 'error' ? { error: 'Pick a priority' } : {}),
    }),
    name: 'Radios',
  };
}

/** Radios: one choice in a titled group; none chosen, chosen, focused, wrong (the group's error), one option disabled. */
export function radiosSet(theme: Theme, close: Icon): ComponentSet {
  const variants = states.map((state) => ({ props: [state], design: radios(theme, close, state) }));
  return { key: 'radios', name: 'Radios', properties: ['State'], variants, width: 900 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function radiosMarkup([state = 'none']: readonly string[]): string {
  const chosen = chosenIndex(state);
  const labels = options
    .map((option, i) => {
      const attrs = [
        i === chosen ? ' checked' : '',
        state === 'disabled' && i === 2 ? ' disabled' : '',
        state === 'focus' && i === chosen ? ` style="${focusStyle}"` : '',
      ].join('');
      return `<label class="feitio-choice"><input type="radio" name="priority-${state}"${attrs}>${option}</label>`;
    })
    .join('');
  return fieldsetMarkup('Priority', `<div class="feitio-choices">${labels}</div>`, {
    ...(state === 'error' ? { error: 'Pick a priority' } : {}),
  });
}

function radiosSets(kit: Kit) {
  return [radiosSet(kit.theme, kit.icon('close')), radioCardSet(kit.theme)];
}

function radiosReference(setKey: string, props: readonly string[]): string | undefined {
  if (setKey === 'radio-card') return radioCardMarkup(props);
  return setKey === 'radios' ? radiosMarkup(props) : undefined;
}

export const radiosComponent: ComponentDefinition = {
  name: 'Radios',
  sets: radiosSets,
  reference: radiosReference,
};
