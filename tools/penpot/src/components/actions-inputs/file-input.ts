import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode, TextStyle } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup, liftStyle } from '../../modules/render/calculations/markup.ts';
import { errorMessage } from './input-box.ts';
import { smallButton } from './small-button.ts';

const states = ['default', 'hover', 'focus', 'over', 'refused', 'disabled'] as const;
type State = (typeof states)[number];

/** The width the area is given (it takes the line). */
const width = 400;
const refusals = ['notes.zip is not a picture or a PDF.', 'scan.pdf is over 5 MB.'];

/** The words of the area: the body size, bold, with the reading line height it inherits from the page. */
function titleStyle(theme: Theme): TextStyle {
  return {
    ...theme.text('ui-body-bold', 'text'),
    lineHeight: theme.num('line-height.text').value,
    typography: undefined,
  };
}

/** The small Button the area holds (a label for the real input): lifted when hovered, the ring when the input has the focus. */
function chooseButton(theme: Theme, state: State): FrameNode {
  return smallButton(theme, 'Choose files', {
    hover: state === 'hover',
    focus: state === 'focus',
    disabled: state === 'disabled',
  });
}

function fileInput(theme: Theme, close: Icon, state: State): FrameNode {
  const over = state === 'over';
  const border = theme.num('border.width').value;
  const words: DesignNode[] = over
    ? [text('over', 'Drop to attach', titleStyle(theme))]
    : [
        text('title', 'Attach files', titleStyle(theme)),
        text('hint', 'Pictures or PDFs, up to 5 MB each', theme.text('caption', 'text-soft')),
        chooseButton(theme, state),
      ];
  if (over)
    words.push(
      text('hint', 'Pictures or PDFs, up to 5 MB each', theme.text('caption', 'text-soft')),
    );
  const inline = theme.num('space.3');
  const block = theme.num('space.4');
  const drop = frame('drop', 'drop', words, {
    h: 'fix',
    width: width - 4 * border,
    layout: flex('column', theme.num('space.2'), [block, inline, block, inline], {
      align: 'center',
    }),
    stroke: {
      ...line(theme, theme.color(over ? 'text' : 'text-soft'), over ? 'solid' : 'dashed'),
      width: px(2 * border),
    },
    radius: corners(theme),
    margin: [2 * border, 2 * border, 2 * border, 2 * border],
    ...(over ? { fill: theme.color('surface-raised') } : {}),
  });
  const refused: DesignNode[] =
    state === 'refused'
      ? [
          frame(
            'refused',
            'refused',
            refusals.map((r, i) => errorMessage(theme, close, r, `refused${i + 1}`)),
            { layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]) },
          ),
        ]
      : [];
  return frame('file-input', 'FileInput', [drop, ...refused], {
    h: 'fix',
    width,
    layout: flex('column', px(theme.num('space.2').value - 2 * border), [
      px(0),
      px(0),
      px(0),
      px(0),
    ]),
  });
}

/** FileInput: the dashed area at rest, its button hovered or focused, files dragged over it, files refused, disabled. */
export function fileInputSet(theme: Theme, close: Icon): ComponentSet {
  const variants = states.map((state) => ({
    props: [state],
    design: fileInput(theme, close, state),
  }));
  return { key: 'file-input', name: 'FileInput', properties: ['State'], variants, width: 1000 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function fileInputMarkup([state = 'default']: readonly string[]): string {
  const styles: Record<string, string> = {
    hover: ` style="${liftStyle}"`,
    focus: ` style="${focusStyle}"`,
  };
  const refused =
    state === 'refused'
      ? refusals
          .map((r) => `<span class="feitio-error-message">${iconMarkup('close')}${r}</span>`)
          .join('')
      : '';
  return `<div class="feitio-file-input" data-ref${state === 'over' ? ' data-over' : ''} style="width: ${width}px"><div class="drop"><strong class="title">Attach files</strong><strong class="over" aria-hidden="true">Drop to attach</strong><span class="hint">Pictures or PDFs, up to 5 MB each</span><input class="feitio-visually-hidden" type="file"${state === 'disabled' ? ' disabled' : ''}><label class="feitio-button" data-size="small"${styles[state] ?? ''}>Choose files</label></div><div class="refused">${refused}</div></div>`;
}

function fileInputSets(kit: Kit) {
  return [fileInputSet(kit.theme, kit.icon('close'))];
}

function fileInputReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'file-input' ? fileInputMarkup(props) : undefined;
}

export const fileInputComponent: ComponentDefinition = {
  name: 'FileInput',
  sets: fileInputSets,
  reference: fileInputReference,
};
