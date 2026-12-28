import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import {
  boxInk,
  boxStateAttrs,
  boxStateStyle,
  boxStates,
  chPerPx,
  inputBox,
  styleAttr,
} from './typed-box.ts';

/** The widths a TextInput is meant for, in characters; full is the whole line (320px here). */
export const inputWidths = ['full', '2', '4', '10', '20', '40'] as const;

/** A sample that fits each width: the placeholder when empty, the value once typed. */
const samples: Record<string, string> = {
  full: 'you@example.com',
  '2': '42',
  '4': '2026',
  '10': '01310-100',
  '20': 'Ana Souza',
  '40': 'you@example.com',
};

/** The board's width: the CSS one (characters, the insets and the line) less the line outside it. */
export function inputWidth(theme: Theme, width: string): number {
  if (width === 'full') return 318;
  const size = theme.text('ui-body', 'text').size;
  return Number(width) * chPerPx * size + 2 * theme.num('space.3').value;
}

/** TextInput, the bare box: the value or the placeholder in the body size, at a width. */
export function textInput(theme: Theme, width: string, state: string): FrameNode {
  const word = text('value', samples[width] ?? '', theme.text('ui-body', boxInk(state)));
  return {
    ...inputBox(theme, state, [word], { h: 'fix', width: inputWidth(theme, width) }),
    key: 'text-input',
    name: 'TextInput',
  };
}

/** TextInput: every width it is meant for, empty (placeholder), filled, hovered, focused, wrong, disabled. */
export function textInputSet(theme: Theme): ComponentSet {
  const variants = inputWidths.flatMap((width) =>
    boxStates.map((state) => ({
      props: [width, state],
      design: textInput(theme, width, state),
    })),
  );
  return {
    key: 'text-input',
    name: 'TextInput',
    properties: ['Width', 'State'],
    variants,
    width: 1400,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

/** The input as Feitio writes it: the sample as the placeholder when empty, as the value otherwise. */
export function inputMarkup(width: string, state: string, extraStyle = ''): string {
  const sample = samples[width] ?? '';
  const content = state === 'empty' ? `placeholder="${sample}"` : `value="${sample}"`;
  const size = width === 'full' ? '' : ` data-width="${width}"`;
  const style = styleAttr(width === 'full' ? 'width: 320px' : '', extraStyle, boxStateStyle(state));
  return `<input class="feitio-input" data-ref${size} ${content}${boxStateAttrs(state)}${style}>`;
}

function textInputSets(kit: Kit) {
  return [textInputSet(kit.theme)];
}

function textInputReference(setKey: string, [width, state]: readonly string[]): string | undefined {
  return setKey === 'text-input' ? inputMarkup(width ?? 'full', state ?? 'empty') : undefined;
}

export const textInputComponent: ComponentDefinition = {
  name: 'TextInput',
  sets: textInputSets,
  reference: textInputReference,
};
