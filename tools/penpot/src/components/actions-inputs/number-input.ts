import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, TextNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import {
  boxInk,
  boxStateAttrs,
  boxStateStyle,
  boxStates,
  inputBox,
  styleAttr,
} from './input-box.ts';
import { inputWidth } from './text-input.ts';

/** The number with no unit, with one before it (money) and one after it (a share). */
const units: Record<string, { prefix?: string; suffix?: string; value: string; width: string }> = {
  none: { value: '12', width: '4' },
  prefix: { prefix: '$', value: '1,250.00', width: '10' },
  suffix: { suffix: '%', value: '15', width: '4' },
};

function unit(theme: Theme, key: string, words: string): TextNode {
  return text(key, words, theme.text('ui-small', 'text-soft'));
}

function numberInput(theme: Theme, kind: string, state: string): FrameNode {
  const u = units[kind] as (typeof units)[string];
  // The number sits at the end of its box, as figures line up in a column.
  const box = inputBox(
    theme,
    state,
    [text('value', u.value, theme.text('ui-body', boxInk(state)))],
    {
      h: 'fix',
      width: inputWidth(theme, u.width),
    },
  );
  const laidBox = {
    ...box,
    layout: box.layout && { ...box.layout, justify: 'end' as const },
    // The box's line sits outside it: a margin of its width keeps it inside the row, as in the CSS.
    margin: [1, 1, 1, 1] as const,
  };
  return frame(
    'number',
    'NumberInput',
    [
      ...(u.prefix ? [unit(theme, 'prefix', u.prefix)] : []),
      laidBox,
      ...(u.suffix ? [unit(theme, 'suffix', u.suffix)] : []),
    ],
    {
      layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], {
        align: 'center',
      }),
    },
  );
}

/** NumberInput: a number at the end of its box, with no unit, a unit before or after; every state of a box. */
export function numberInputSet(theme: Theme): ComponentSet {
  const variants = Object.keys(units).flatMap((kind) =>
    boxStates.map((state) => ({ props: [kind, state], design: numberInput(theme, kind, state) })),
  );
  return {
    key: 'number-input',
    name: 'NumberInput',
    properties: ['Unit', 'State'],
    variants,
    width: 1200,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function numberMarkup([kind = 'none', state = 'filled']: readonly string[]): string {
  const u = units[kind] as (typeof units)[string];
  const content = state === 'empty' ? `placeholder="${u.value}"` : `value="${u.value}"`;
  const input = `<input class="feitio-input" type="text" inputmode="decimal" data-width="${u.width}" ${content}${boxStateAttrs(state)}${styleAttr(boxStateStyle(state))}>`;
  const before = u.prefix ? `<span class="unit">${u.prefix}</span>` : '';
  const after = u.suffix ? `<span class="unit">${u.suffix}</span>` : '';
  return `<span class="feitio-number" data-ref>${before}${input}${after}</span>`;
}

function numberInputSets(kit: Kit) {
  return [numberInputSet(kit.theme)];
}

function numberInputReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'number-input' ? numberMarkup(props) : undefined;
}

export const numberInputComponent: ComponentDefinition = {
  name: 'NumberInput',
  sets: numberInputSets,
  reference: numberInputReference,
};
