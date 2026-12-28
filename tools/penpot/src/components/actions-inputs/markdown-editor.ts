import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode, Stroke, TextStyle } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { ringLine } from './input-box.ts';

const states = ['write', 'view-hover', 'focus', 'preview', 'broken'] as const;
type State = (typeof states)[number];

/** The width the editor is given (it takes the line), its line included. */
const width = 480;
/** The rows the source shows. */
const rows = 6;
const source = ['# Thursday post', '', 'Draft is ready. Art by Friday.', 'See [[Brief]].'];
const brokenSource = ['# Thursday post', '', 'Draft is ready. Art by Friday.', 'See [[Old plan]].'];
const brokenWords = '1 link goes to no note: Old plan';

function inner(theme: Theme, colour: string): Stroke {
  return {
    paint: theme.color(colour),
    width: theme.num('border.width'),
    style: 'solid',
    align: 'inner',
  };
}

/**
 * The source's face: 0.88rem with room between lines. Feitio writes it in the system's monospace
 * (ui-monospace), which Penpot does not have: it is drawn in Feitio's UI face at the same size and line.
 */
function sourceStyle(theme: Theme): TextStyle {
  return {
    ...theme.text('ui-small', 'text'),
    size: 14.08,
    lineHeight: theme.num('line-height.text').value,
    typography: undefined,
  };
}

/** A view button: bold small words, a transparent line until hovered (the hairline) or pressed (ink, on top paper). */
function viewButton(theme: Theme, word: string, look: 'rest' | 'hover' | 'pressed'): FrameNode {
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
        ? { fill: theme.color('surface-top'), stroke: inner(theme, 'text') }
        : {}),
    },
  );
}

/** The bar: the views (Write, Preview) and, at the end, the kind of file; raised paper with the hairline under it. */
function bar(theme: Theme, state: State): FrameNode {
  const preview = state === 'preview';
  const views = frame(
    'views',
    'views',
    [
      viewButton(theme, 'Write', preview ? 'rest' : 'pressed'),
      viewButton(theme, 'Preview', preview ? 'pressed' : state === 'view-hover' ? 'hover' : 'rest'),
    ],
    { layout: flex('row', theme.num('space.1'), [px(0), px(0), px(0), px(0)]) },
  );
  const hairline = frame('hairline', 'hairline', [], {
    h: 'fill',
    v: 'fix',
    height: theme.num('border.width').value,
    pinBottom: true,
    fill: theme.color('line'),
  });
  const space1 = theme.num('space.1');
  const space2 = theme.num('space.2');
  return frame(
    'bar',
    'bar',
    [views, text('kind', 'Markdown', theme.text('ui-small', 'text-soft')), hairline],
    {
      h: 'fill',
      layout: flex(
        'row',
        space2,
        [space1, space2, px(space1.value + theme.num('border.width').value), space2],
        {
          align: 'center',
          justify: 'space-between',
        },
      ),
      fill: theme.color('surface-raised'),
      radius: [theme.num('radius.top-left'), theme.num('radius.top-right'), px(0), px(0)],
    },
  );
}

function writePane(theme: Theme, lines: readonly string[], focused: boolean): FrameNode {
  const style = sourceStyle(theme);
  const inset = theme.num('space.3');
  return frame(
    'write',
    'write',
    lines.map((l, i) => text(`line${i + 1}`, l || ' ', style, { h: 'fill' })),
    {
      h: 'fill',
      minH: rows * style.size * style.lineHeight + 2 * inset.value,
      layout: flex('column', px(0), [inset, inset, inset, inset]),
      // The ring of the pane: Feitio's sits 3px out (outline-offset); a board with no paper of its own
      // takes it as its own outer line here.
      ...(focused ? { stroke: ringLine(theme) } : {}),
    },
  );
}

/** The preview: the note as it reads, a heading in the UI face, the text in the reading face, the link in the orange for text. */
function previewPane(theme: Theme): FrameNode {
  const space = theme.num('space.2').value;
  const reading = theme.text('body', 'text');
  return frame(
    'preview',
    'preview',
    [
      text('h2', 'Thursday post', theme.text('h3', 'text'), { margin: [0, 0, space, 0] }),
      text('p1', 'Draft is ready. Art by Friday.', reading, { margin: [0, 0, space, 0] }),
      frame(
        'p2',
        'p2',
        [
          text('see', 'See ', reading),
          text('link', 'Brief', { ...theme.text('body', 'accent-strong'), underline: true }),
          text('stop', '.', reading),
        ],
        { layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]) },
      ),
    ],
    {
      h: 'fill',
      layout: flex('column', px(0), [
        theme.num('space.3'),
        theme.num('space.4'),
        theme.num('space.3'),
        theme.num('space.4'),
      ]),
    },
  );
}

function markdownEditor(theme: Theme, state: State): FrameNode {
  const pane =
    state === 'preview'
      ? previewPane(theme)
      : writePane(theme, state === 'broken' ? brokenSource : source, state === 'focus');
  const broken: DesignNode[] =
    state === 'broken'
      ? [
          frame(
            'broken',
            'broken',
            [text('words', brokenWords, theme.text('ui-small-bold', 'error'))],
            {
              h: 'fill',
              layout: flex('row', px(0), [
                px(0),
                theme.num('space.3'),
                theme.num('space.2'),
                theme.num('space.3'),
              ]),
            },
          ),
        ]
      : [];
  return frame('editor', 'MarkdownEditor', [bar(theme, state), pane, ...broken], {
    h: 'fix',
    width: width - 2 * theme.num('border.width').value,
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('text')),
    radius: corners(theme),
  });
}

/** MarkdownEditor: writing (Write pressed), a view hovered, the source focused, the preview, a link to no note. */
export function markdownEditorSet(theme: Theme): ComponentSet {
  const variants = states.map((state) => ({
    props: [state],
    design: markdownEditor(theme, state),
  }));
  return {
    key: 'markdown-editor',
    name: 'MarkdownEditor',
    properties: ['State'],
    variants,
    width: 1100,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS. The side-by-side
// view only shows on a wide screen: its button is left out here.

function editorMarkup([state = 'write']: readonly string[]): string {
  const s = state as State;
  const preview = s === 'preview';
  const hover = s === 'view-hover' ? ' style="border-color: var(--feitio-color-line)"' : '';
  const views = `<div class="views" role="group"><button type="button" data-view="write" aria-pressed="${!preview}">Write</button><button type="button" data-view="preview" aria-pressed="${preview}"${hover}>Preview</button></div>`;
  const lines = (s === 'broken' ? brokenSource : source).join('\n');
  const marks = s === 'broken' ? lines.replace('[[Old plan]]', '<mark>[[Old plan]]</mark>') : lines;
  const focus = s === 'focus' ? ` style="${focusStyle}"` : '';
  return `<div class="feitio-markdown-editor" data-ref data-view="${preview ? 'preview' : 'write'}" style="width: ${width}px"><div class="bar">${views}<span class="kind">Markdown</span></div><div class="panes"><div class="write"${focus}><div class="marks" aria-hidden="true">${marks}</div><textarea class="source" rows="${rows}" spellcheck="false">${lines}</textarea></div><div class="preview feitio-rich-text"><h2>Thursday post</h2><p>Draft is ready. Art by Friday.</p><p>See <a href="#">Brief</a>.</p></div></div><p class="broken">${s === 'broken' ? brokenWords : ''}</p></div>`;
}

function markdownEditorSets(kit: Kit) {
  return [markdownEditorSet(kit.theme)];
}

function markdownEditorReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'markdown-editor' ? editorMarkup(props) : undefined;
}

export const markdownEditorComponent: ComponentDefinition = {
  name: 'MarkdownEditor',
  sets: markdownEditorSets,
  reference: markdownEditorReference,
};
