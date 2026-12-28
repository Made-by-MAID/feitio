import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, TextStyle } from '../../modules/design/data/node.ts';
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

const rows = 3;
const sample = 'Bring the documents and confirm the time with the office.';
const longSample =
  'Bring the documents, confirm the time with the office, ask about parking and leave early enough to find the building.';

/** A Textarea's words: the UI face at the body size, with the reading line height. */
function areaStyle(theme: Theme, ink: string): TextStyle {
  return {
    ...theme.text('ui-body', ink),
    lineHeight: theme.text('body', ink).lineHeight,
    typography: undefined,
  };
}

function counter(theme: Theme, over: boolean): FrameNode['children'][number] {
  return text(
    'count',
    over ? '7 over' : `${sample.length} / 500`,
    theme.text(over ? 'ui-small-bold' : 'ui-small', over ? 'error' : 'text-soft'),
    { alignSelf: 'end' },
  );
}

function textarea(theme: Theme, count: string, state: string): FrameNode {
  const style = areaStyle(theme, boxInk(state));
  const border = theme.num('border.width').value;
  const block = theme.num('space.2');
  const inline = theme.num('space.3');
  const words = text('value', count === 'over' ? longSample : sample, style, { h: 'fill' });
  const area = {
    ...inputBox(theme, state, [words], {
      h: 'fill',
      v: 'fix',
      // As many lines as its rows, with space-2 above and below.
      height: rows * style.size * style.lineHeight + 2 * block.value,
      layout: flex('row', px(0), [block, inline, block, inline]),
      // Longer than its rows, the text scrolls inside the box.
      clip: true,
    }),
    key: 'textarea',
    name: 'textarea',
    margin: [border, border, border, border] as const,
  };
  return frame(
    'field',
    'Textarea',
    [area, ...(count === 'none' ? [] : [counter(theme, count === 'over')])],
    { h: 'fix', width: 320, layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

/** Textarea: every state of a box, with no counter or with one; past the limit, wrong with the counter in wine. */
export function textareaSet(theme: Theme): ComponentSet {
  const variants = [
    ...['none', 'count'].flatMap((count) =>
      boxStates.map((state) => ({ props: [count, state], design: textarea(theme, count, state) })),
    ),
    { props: ['over', 'error'], design: textarea(theme, 'over', 'error') },
  ];
  return {
    key: 'textarea',
    name: 'Textarea',
    properties: ['Counter', 'State'],
    variants,
    width: 1400,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function textareaMarkup([count = 'none', state = 'filled']: readonly string[]): string {
  const words = count === 'over' ? longSample : sample;
  const content = state === 'empty' ? '' : words;
  const placeholder = state === 'empty' ? ` placeholder="${words}"` : '';
  const area = `<textarea class="feitio-textarea" rows="${rows}"${placeholder}${boxStateAttrs(state)}${styleAttr('display: block', boxStateStyle(state))}>${content}</textarea>`;
  const counterHtml =
    count === 'none'
      ? ''
      : count === 'over'
        ? '<span class="feitio-textarea-count" data-over>7 over</span>'
        : `<span class="feitio-textarea-count">${sample.length} / 500</span>`;
  return `<div data-ref style="width: 320px">${area}${counterHtml}</div>`;
}

function textareaSets(kit: Kit) {
  return [textareaSet(kit.theme)];
}

function textareaReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'textarea' ? textareaMarkup(props) : undefined;
}

export const textareaComponent: ComponentDefinition = {
  name: 'Textarea',
  sets: textareaSets,
  reference: textareaReference,
};
