import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, TextNode, TextStyle } from '../../modules/design/data/node.ts';
import { corners, flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, liftStyle } from '../../modules/render/calculations/markup.ts';
import { buttonSet } from '../actions-inputs/button.ts';
import { focusRing } from './samples.ts';

const width = 400;

/** A piece of a line of code and its role colour (c-tag, c-attr, c-value, c-punct; plain is the text). */
type Piece = { readonly role: 'tag' | 'attr' | 'value' | 'punct' | 'plain'; readonly text: string };

const html: readonly (readonly Piece[])[] = [
  [
    { role: 'punct', text: '<' },
    { role: 'tag', text: 'a' },
    { role: 'attr', text: ' href' },
    { role: 'punct', text: '=' },
    { role: 'value', text: '"/"' },
    { role: 'punct', text: '>' },
    { role: 'plain', text: 'Home' },
    { role: 'punct', text: '</' },
    { role: 'tag', text: 'a' },
    { role: 'punct', text: '>' },
  ],
];

const shell: readonly (readonly Piece[])[] = [[{ role: 'plain', text: 'bun add @feitio/core' }]];

const roleColours: Record<Piece['role'], string> = {
  tag: 'accent-strong',
  attr: 'ok',
  value: 'text',
  punct: 'text-soft',
  plain: 'text',
};

/**
 * The code's type: 0.88rem with a line height of 1.6. Feitio's CSS writes it in the system's monospace
 * (ui-monospace, SF Mono, Menlo), which Penpot does not have: it is drawn in Feitio's sans, so a line is
 * narrower here than in the browser; sizes and colours are the CSS's.
 */
function codeStyle(theme: Theme, piece: Piece): TextStyle {
  const base = theme.text('ui-small', roleColours[piece.role]);
  return {
    ...base,
    size: theme.num('font-size.small').value * 0.88,
    lineHeight: 1.6,
    // The tag is semi-bold (600) in the CSS; the sans ships 500 and 700.
    weight: piece.role === 'tag' ? 700 : base.weight,
    typography: undefined,
  };
}

function codeLine(theme: Theme, pieces: readonly Piece[], index: number): FrameNode {
  return frame(
    `line-${index + 1}`,
    `line ${index + 1}`,
    pieces.map(
      (piece, i): TextNode => text(`${piece.role}-${i + 1}`, piece.text, codeStyle(theme, piece)),
    ),
    { layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

/** The Copy button: Feitio's small default Button on top paper; "Copied" in the ok colour once done. */
function copyButton(theme: Theme, check: Icon, state: string): FrameNode {
  const look = state === 'hover' ? 'hover' : 'default';
  const button = buttonSet(theme, check).variants.find(
    (v) => v.props.join() === ['default', 'small', 'no', look].join(),
  )?.design as FrameNode;
  const done = state === 'copied';
  const ink = done ? 'ok' : 'text';
  return {
    ...button,
    key: 'copy',
    name: 'copy',
    children: [text('label', done ? 'Copied' : 'Copy', theme.text('ui-small-bold', ink))],
    ...(done && button.stroke ? { stroke: { ...button.stroke, paint: theme.color('ok') } } : {}),
  };
}

/** A CodeBlock's design (Example draws one too, under its summary). */
export function codeBlock(theme: Theme, check: Icon, syntax: string, state: string): FrameNode {
  const label = {
    ...theme.text('ui-small-bold', 'text-soft'),
    size: theme.num('font-size.small').value * 0.8,
    typography: undefined,
  };
  const bar = frame(
    'bar',
    'bar',
    [
      text('language', syntax === 'shell' ? 'Shell' : 'HTML', label),
      copyButton(theme, check, state),
    ],
    {
      h: 'fill',
      layout: flex(
        'row',
        theme.num('space.3'),
        [theme.num('space.2'), theme.num('space.2'), theme.num('space.2'), theme.num('space.4')],
        { align: 'center', justify: 'space-between' },
      ),
    },
  );
  // The bar's border-bottom: a hairline in the flow, as tall as the border.
  const hairline = frame('hairline', 'hairline', [], {
    h: 'fill',
    v: 'fix',
    height: theme.num('border.width').value,
    fill: theme.color('line'),
  });
  const inset = theme.num('space.4');
  const pre = frame(
    'pre',
    'code',
    (syntax === 'shell' ? shell : html).map((pieces, i) => codeLine(theme, pieces, i)),
    {
      h: 'fill',
      layout: flex('column', px(0), [inset, inset, inset, inset]),
      // The code takes the keyboard's focus (to scroll it): the ring on the raised paper around it.
      // Filled like the paper under it, so Penpot draws the ring around the board, not around its words.
      ...(state === 'focus'
        ? {
            fill: theme.color('surface-raised'),
            ...focusRing(theme, { lined: false, ground: 'surface-raised' }),
          }
        : {}),
    },
  );
  return frame('code-block', 'CodeBlock', [bar, hairline, pre], {
    h: 'fix',
    width,
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
    fill: theme.color('surface-raised'),
    radius: corners(theme),
  });
}

/** CodeBlock: code in its role colours under a bar that names the language, with Copy (hovered, "Copied" once done) and the code focused. */
export function codeBlockSet(theme: Theme, check: Icon): ComponentSet {
  const variants = [
    ['html', 'default'],
    ['html', 'hover'],
    ['html', 'copied'],
    ['html', 'focus'],
    ['shell', 'default'],
  ].map(([syntax = 'html', state = 'default']) => ({
    props: [syntax, state],
    design: codeBlock(theme, check, syntax, state),
  }));
  return {
    key: 'code-block',
    name: 'CodeBlock',
    properties: ['Syntax', 'State'],
    variants,
    width: 1400,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function pieceMarkup(piece: Piece): string {
  const escaped = piece.text.replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  if (piece.role === 'plain') return escaped;
  // The space before an attribute sits outside its colour.
  const lead = piece.role === 'attr' ? ' ' : '';
  return `${lead}<span class="c-${piece.role}">${escaped.trimStart()}</span>`;
}

/** A CodeBlock's HTML, `width` px wide when given (Example puts one in its details, as wide as they are). */
export function codeBlockMarkup(
  [syntax = 'html', state = 'default']: readonly string[],
  fixed: number | null = width,
): string {
  const lines = (syntax === 'shell' ? shell : html)
    .map((pieces) => pieces.map(pieceMarkup).join(''))
    .join('\n');
  const buttonAttrs = [
    state === 'copied' ? ' data-done' : '',
    state === 'hover' ? ` style="${liftStyle}"` : '',
  ].join('');
  const preAttrs = state === 'focus' ? ` style="${focusStyle}"` : '';
  return `<div class="feitio-code" data-ref data-lang="${syntax}"${fixed === null ? '' : ` style="width: ${fixed}px"`}><div class="bar"><span>${syntax === 'shell' ? 'Shell' : 'HTML'}</span><button type="button" class="feitio-button copy" data-size="small"${buttonAttrs}>${state === 'copied' ? 'Copied' : 'Copy'}</button></div><pre tabindex="0"${preAttrs}><code>${lines}</code></pre></div>`;
}

function codeBlockSets(kit: Kit) {
  return [codeBlockSet(kit.theme, kit.icon('check'))];
}

function codeBlockReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'code-block' ? codeBlockMarkup(props) : undefined;
}

export const codeBlockComponent: ComponentDefinition = {
  name: 'CodeBlock',
  sets: codeBlockSets,
  reference: codeBlockReference,
};
