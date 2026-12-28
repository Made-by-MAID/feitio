import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode, Stroke, TextStyle } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { fieldLabel, focusRing, inputBox, ringLine } from './input-box.ts';
import { smallButton } from './small-button.ts';

const states = [
  'empty',
  'filled',
  'hover',
  'focus',
  'tool-hover',
  'tool-focus',
  'pressed',
  'link',
  'error',
] as const;
type State = (typeof states)[number];

/** The width the editor is given (it takes the line), its line included. */
const width = 480;
const tools = ['Bold', 'Italic', 'List', 'Link'];

function inner(theme: Theme, colour: string): Stroke {
  return {
    paint: theme.color(colour),
    width: theme.num('border.width'),
    style: 'solid',
    align: 'inner',
  };
}

/** A tool: small bold words, a transparent line until hovered (the hairline) or pressed (ink, on raised paper); focused, the ring inside it. */
function tool(theme: Theme, word: string, look: 'rest' | 'hover' | 'pressed' | 'focus'): FrameNode {
  const border = theme.num('border.width').value;
  const inline = px(theme.num('space.2').value + border);
  return frame(
    word.toLowerCase(),
    word,
    [text('label', word, theme.text('ui-small-bold', 'text'))],
    {
      minH: theme.num('control.min-size-small').value,
      layout: flex('row', px(0), [px(0), inline, px(0), inline], {
        align: 'center',
        justify: 'center',
      }),
      radius: corners(theme),
      ...(look === 'hover' ? { stroke: inner(theme, 'line') } : {}),
      ...(look === 'pressed'
        ? { fill: theme.color('surface-raised'), stroke: inner(theme, 'text') }
        : {}),
      ...(look === 'focus' ? { stroke: { ...ringLine(theme), align: 'inner' as const } } : {}),
    },
  );
}

/** A band across the editor with the hairline under it (the CSS border-block-end), drawn pinned to its foot. */
function band(
  theme: Theme,
  key: string,
  children: DesignNode[],
  pad: number,
  gap: number,
): FrameNode {
  const hairline = frame('hairline', 'hairline', [], {
    h: 'fill',
    v: 'fix',
    height: theme.num('border.width').value,
    pinBottom: true,
    fill: theme.color('line'),
  });
  return frame(key, key, [...children, hairline], {
    h: 'fill',
    layout: flex(
      'row',
      px(gap),
      [px(pad), px(pad), px(pad + theme.num('border.width').value), px(pad)],
      {
        align: 'center',
      },
    ),
  });
}

function toolLook(state: State, index: number): 'rest' | 'hover' | 'pressed' | 'focus' {
  if (index !== 0) return 'rest';
  if (state === 'tool-hover') return 'hover';
  if (state === 'tool-focus') return 'focus';
  return state === 'pressed' ? 'pressed' : 'rest';
}

/** The link field, open under the tools: its label, the address and the two buttons. */
function linkField(theme: Theme): FrameNode {
  const small = theme.num('control.min-size-small').value - 2 * theme.num('border.width').value;
  const address = inputBox(
    theme,
    'address',
    [text('value', 'https://feitio.dev/brief', theme.text('ui-body', 'text'))],
    {},
    { h: 'fill', minH: small, margin: [1, 1, 1, 1] },
  );
  const space = theme.num('space.2').value;
  return band(
    theme,
    'link-field',
    [
      fieldLabel(theme, 'Address'),
      address,
      smallButton(theme, 'Apply', {}, 'apply'),
      smallButton(theme, 'Cancel', {}, 'cancel'),
    ],
    space,
    space - 2 * theme.num('border.width').value,
  );
}

function reading(theme: Theme, colour: string, weight?: number): TextStyle {
  const style = theme.text('body', colour);
  return weight === undefined ? style : { ...style, weight, typography: undefined };
}

/** The writing: a paragraph and a list (a bold item, a plain one, a link), in the reading face. */
function writing(theme: Theme): DesignNode[] {
  const indent = 1.2 * theme.num('font-size.body').value;
  function item(key: string, words: string, style: TextStyle): FrameNode {
    return frame(
      key,
      words,
      [
        // The disc the browser draws for a list item, outside the text, half way up its first line.
        {
          kind: 'ellipse',
          key: 'bullet',
          name: 'bullet',
          h: 'fix',
          v: 'fix',
          width: 6,
          height: 6,
          fill: theme.color('text'),
          margin: [13, 8, 0, -14],
        },
        text('words', words, style),
      ],
      {
        layout: flex('row', px(0), [px(0), px(0), px(0), px(indent)]),
      },
    );
  }
  return [
    text('p', 'Thursday’s post:', reading(theme, 'text'), {
      margin: [0, 0, theme.num('space.2').value, 0],
    }),
    frame(
      'list',
      'list',
      [
        item('i1', 'Draft ready', reading(theme, 'text', theme.num('font-weight.bold').value)),
        item('i2', 'Art by Friday', reading(theme, 'text')),
        item('i3', 'See the brief', { ...reading(theme, 'accent-strong'), underline: true }),
      ],
      { layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
    ),
  ];
}

function editor(theme: Theme, state: State): FrameNode {
  const space = theme.num('space.1').value;
  const toolBand = band(
    theme,
    'tools',
    tools.map((t, i) => tool(theme, t, toolLook(state, i))),
    space,
    space,
  );
  const area = frame(
    'area',
    'area',
    state === 'empty'
      ? [text('placeholder', 'Write the post', reading(theme, 'text-soft'))]
      : writing(theme),
    {
      h: 'fill',
      minH: theme.num('line-height.text').value * 4 * theme.num('font-size.body').value,
      layout: flex('column', px(0), [
        theme.num('space.2'),
        theme.num('space.3'),
        theme.num('space.2'),
        theme.num('space.3'),
      ]),
    },
  );
  const ink = state === 'error' ? 'error' : state === 'hover' ? 'accent-strong' : 'text';
  return frame(
    'editor',
    'RichTextEditor',
    state === 'link' ? [toolBand, linkField(theme), area] : [toolBand, area],
    {
      h: 'fix',
      width: width - 2 * theme.num('border.width').value,
      layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color(ink)),
      radius: corners(theme),
      ...(state === 'focus' ? focusRing(theme) : {}),
    },
  );
}

/** RichTextEditor: empty, with words, hovered, focused, a tool hovered, focused or pressed, the link field open, wrong. */
export function richTextEditorSet(theme: Theme): ComponentSet {
  const variants = states.map((state) => ({ props: [state], design: editor(theme, state) }));
  return {
    key: 'rich-text-editor',
    name: 'RichTextEditor',
    properties: ['State'],
    variants,
    width: 1100,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function toolMarkup(word: string, look: string): string {
  const styles: Record<string, string> = {
    hover: ' aria-pressed="false" style="border-color: var(--feitio-color-line)"',
    focus:
      ' aria-pressed="false" style="outline: var(--feitio-focus-width) solid var(--feitio-color-accent); outline-offset: calc(var(--feitio-focus-width) * -1)"',
    pressed: ' aria-pressed="true"',
  };
  return `<button type="button"${styles[look] ?? ' aria-pressed="false"'}>${word}</button>`;
}

function editorMarkup([state = 'empty']: readonly string[]): string {
  const s = state as State;
  const toolsHtml = tools.map((t, i) => toolMarkup(t, toolLook(s, i))).join('');
  const link =
    s === 'link'
      ? '<div class="link-field"><label class="feitio-label">Address</label><input class="feitio-input" type="url" value="https://feitio.dev/brief"><button type="button" class="feitio-button" data-size="small">Apply</button><button type="button" class="feitio-button" data-size="small">Cancel</button></div>'
      : '';
  const content =
    s === 'empty'
      ? ''
      : '<p>Thursday’s post:</p><ul><li><strong>Draft ready</strong></li><li>Art by Friday</li><li><a href="#">See the brief</a></li></ul>';
  const area = `<div class="area feitio-rich-text" role="textbox"${s === 'error' ? ' aria-invalid="true"' : ''} data-placeholder="Write the post"${s === 'empty' ? ' data-empty' : ''}>${content}</div>`;
  const styles: Record<string, string> = {
    hover: '; border-color: var(--feitio-color-accent-strong)',
    focus: `; ${focusStyle}`,
  };
  return `<div class="feitio-rich-text-editor" data-ref style="width: ${width}px${styles[s] ?? ''}"><div class="tools" role="toolbar">${toolsHtml}</div>${link}${area}</div>`;
}

function richTextEditorSets(kit: Kit) {
  return [richTextEditorSet(kit.theme)];
}

function richTextEditorReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'rich-text-editor' ? editorMarkup(props) : undefined;
}

export const richTextEditorComponent: ComponentDefinition = {
  name: 'RichTextEditor',
  sets: richTextEditorSets,
  reference: richTextEditorReference,
};
