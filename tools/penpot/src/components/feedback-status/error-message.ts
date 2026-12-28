import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';

const messages: Record<string, string> = {
  short: 'Enter a valid email',
  long: 'The date must be after the first of March',
};

/** A field's error: the X (Feitio's icon size, 1.35em) and the words, bold, in wine. */
export function errorMessage(theme: Theme, close: Icon, words: string): FrameNode {
  const style = theme.text('ui-small-bold', 'error');
  return frame(
    'error-message',
    'ErrorMessage',
    [
      iconDesign(close, style.size * 1.35, theme.color('error'), { instance: true }),
      text('message', words, style),
    ],
    {
      layout: flex('row', theme.num('space.1'), [px(0), px(0), px(0), px(0)], {
        align: 'center',
      }),
    },
  );
}

/** ErrorMessage: under a field, what is wrong and how to fix it, with the X; a short and a longer one. */
export function errorMessageSet(theme: Theme, close: Icon): ComponentSet {
  const variants = Object.entries(messages).map(([length, words]) => ({
    props: [length],
    design: errorMessage(theme, close, words),
  }));
  return {
    key: 'error-message',
    name: 'ErrorMessage',
    properties: ['Length'],
    variants,
    width: 560,
  };
}

function errorMessageSets(kit: Kit) {
  return [errorMessageSet(kit.theme, kit.icon('close'))];
}

function errorMessageReference(setKey: string, props: readonly string[]): string | undefined {
  if (setKey !== 'error-message') return undefined;
  return `<span class="feitio-error-message" data-ref>${iconMarkup('close')}${messages[props[0] ?? 'short']}</span>`;
}

export const errorMessageComponent: ComponentDefinition = {
  name: 'ErrorMessage',
  sets: errorMessageSets,
  reference: errorMessageReference,
};
