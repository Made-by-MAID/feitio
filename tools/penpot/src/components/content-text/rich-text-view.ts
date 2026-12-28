import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, TextStyle } from '../../modules/design/data/node.ts';
import { corners, flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

const width = 480;

/** A run of a line: plain, bold or a link. */
type Run = { readonly kind: 'plain' | 'bold' | 'link'; readonly text: string };

const paragraph: readonly Run[] = [
  { kind: 'plain', text: 'Backup runs ' },
  { kind: 'bold', text: 'every Sunday' },
  { kind: 'plain', text: ' at 02:00.' },
];

const items: readonly (readonly Run[])[] = [
  [{ kind: 'plain', text: 'Keeps the last eight copies.' }],
  [
    { kind: 'plain', text: 'Read the ' },
    { kind: 'link', text: 'restore guide' },
    { kind: 'plain', text: '.' },
  ],
];

function runStyle(theme: Theme, run: Run): TextStyle {
  const body = theme.text('body', run.kind === 'link' ? 'accent-strong' : 'text');
  if (run.kind === 'bold')
    return { ...body, weight: theme.num('font-weight.bold').value, typography: undefined };
  return run.kind === 'link' ? { ...body, underline: true } : body;
}

function runs(theme: Theme, key: string, line: readonly Run[]): FrameNode {
  return frame(
    key,
    key,
    line.map((run, i) => text(`${run.kind}-${i + 1}`, run.text, runStyle(theme, run))),
    { layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

/**
 * A list item: Chrome's disc (a dot about a third of the em wide, centred on the first line, its middle
 * 16px before the text) in the list's 1.2em of indent, then the line.
 */
function item(theme: Theme, line: readonly Run[], index: number): FrameNode {
  const body = theme.text('body', 'text');
  const indent = body.size * 1.2;
  const disc = 7;
  const marker = frame(
    'marker',
    'marker',
    [
      {
        kind: 'ellipse',
        key: 'disc',
        name: 'disc',
        h: 'fix',
        v: 'fix',
        width: disc,
        height: disc,
        fill: body.color,
      },
    ],
    {
      h: 'fix',
      v: 'fix',
      width: indent,
      height: body.size * body.lineHeight,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(indent - 16 - disc / 2)], {
        align: 'center',
      }),
    },
  );
  return frame(`item-${index + 1}`, `item ${index + 1}`, [marker, runs(theme, 'line', line)], {
    layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]),
  });
}

function richTextView(theme: Theme, variant: string): FrameNode {
  const paper = variant === 'paper';
  const block = theme.num('space.3');
  const inline = theme.num('space.4');
  const list = frame(
    'list',
    'list',
    items.map((line, i) => item(theme, line, i)),
    { h: 'fill', layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
  );
  return frame('rich-text-view', 'RichTextView', [runs(theme, 'paragraph', paragraph), list], {
    h: 'fix',
    width: paper ? width : width - 2 * inline.value,
    // Paragraphs and lists keep space.2 under them, the last one none.
    layout: flex(
      'column',
      theme.num('space.2'),
      paper ? [block, inline, block, inline] : [px(0), px(0), px(0), px(0)],
    ),
    ...(paper ? { fill: theme.color('surface-raised'), radius: corners(theme) } : {}),
  });
}

/** RichTextView: Markdown shown for reading (paragraphs, lists, bold, links) in the serif; on raised paper, or plain inside what holds it. */
export function richTextViewSet(theme: Theme): ComponentSet {
  const variants = ['paper', 'plain'].map((variant) => ({
    props: [variant],
    design: richTextView(theme, variant),
  }));
  return {
    key: 'rich-text-view',
    name: 'RichTextView',
    properties: ['Variant'],
    variants,
    width: 1100,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function runMarkup(run: Run): string {
  if (run.kind === 'bold') return `<strong>${run.text}</strong>`;
  return run.kind === 'link' ? `<a href="#">${run.text}</a>` : run.text;
}

function richTextViewMarkup([variant]: readonly string[]): string {
  const plain = variant === 'plain';
  const list = items.map((line) => `<li>${line.map(runMarkup).join('')}</li>`).join('');
  return `<div class="feitio-rich-text feitio-rich-text-view" data-ref${plain ? ' data-variant="plain"' : ''} style="width: ${plain ? width - 48 : width}px"><p>${paragraph.map(runMarkup).join('')}</p><ul>${list}</ul></div>`;
}

function richTextViewSets(kit: Kit) {
  return [richTextViewSet(kit.theme)];
}

function richTextViewReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'rich-text-view' ? richTextViewMarkup(props) : undefined;
}

export const richTextViewComponent: ComponentDefinition = {
  name: 'RichTextView',
  sets: richTextViewSets,
  reference: richTextViewReference,
};
