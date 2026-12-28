import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './focus-ring.ts';

const title = 'Fix 3 things to send the form';
const errors = ['Enter your name', 'Enter a valid email', 'Pick a date after today'];

/** A link of the list: its disc in the padding before it (the list's own marker), the words in wine. */
function errorItem(theme: Theme, index: number, words: string): FrameNode {
  // The list reads at the body's line height (1.6): the CSS only sets its size.
  const style = { ...theme.text('caption', 'error'), weight: 700, typography: undefined };
  const indent = 1.2 * theme.num('font-size.small').value;
  return frame(
    `error-${index}`,
    words,
    [
      // Chrome's disc: about a third of the font size, its right edge 0.45em before the words.
      frame(
        'marker',
        'marker',
        [
          {
            kind: 'ellipse',
            key: 'disc',
            name: 'disc',
            h: 'fix',
            v: 'fix',
            width: 5.5,
            height: 5.5,
            fill: theme.color('text'),
          },
        ],
        {
          h: 'fix',
          v: 'fill',
          width: indent,
          layout: flex('row', px(0), [px(0), px(7.2), px(0), px(0)], {
            justify: 'end',
            align: 'center',
          }),
        },
      ),
      text('link', words, { ...style, underline: true }),
    ],
    { layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

function errorSummary(theme: Theme, close: Icon, state: string): FrameNode {
  // The heading: h3's size, bold, at the "normal" line height (the CSS sets the font shorthand).
  const heading = { ...theme.text('h3', 'error'), lineHeight: 1.2, typography: undefined };
  const inset = theme.num('space.4');
  return frame(
    'error-summary',
    'ErrorSummary',
    [
      frame(
        'heading',
        'heading',
        [
          iconDesign(close, heading.size * 1.35, theme.color('error'), { instance: true }),
          text('title', title, heading),
        ],
        {
          layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], {
            align: 'center',
          }),
        },
      ),
      frame(
        'list',
        'errors',
        errors.map((words, i) => errorItem(theme, i, words)),
        { layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]) },
      ),
    ],
    {
      h: 'fix',
      // 480 in the reference, line included.
      width: 478,
      layout: flex('column', theme.num('space.2'), [inset, inset, inset, inset]),
      fill: theme.color('error-surface'),
      stroke: line(theme, theme.color('error')),
      radius: corners(theme),
      ...(state === 'focus' ? focusRing(theme, true) : {}),
    },
  );
}

/** ErrorSummary: every error of the form at the top, each a link to its field; it takes the focus when the form is sent. */
export function errorSummarySet(theme: Theme, close: Icon): ComponentSet {
  const variants = ['default', 'focus'].map((state) => ({
    props: [state],
    design: errorSummary(theme, close, state),
  }));
  return {
    key: 'error-summary',
    name: 'ErrorSummary',
    properties: ['State'],
    variants,
    width: 1080,
  };
}

function errorSummarySets(kit: Kit) {
  return [errorSummarySet(kit.theme, kit.icon('close'))];
}

function errorSummaryReference(setKey: string, props: readonly string[]): string | undefined {
  if (setKey !== 'error-summary') return undefined;
  const style = props[0] === 'focus' ? `; ${focusStyle}` : '';
  const items = errors.map((e, i) => `<li><a href="#field-${i}">${e}</a></li>`).join('');
  return `<div class="feitio-error-summary" data-ref role="alert" tabindex="-1" style="width: 480px${style}"><h3>${iconMarkup('close')}${title}</h3><ul>${items}</ul></div>`;
}

export const errorSummaryComponent: ComponentDefinition = {
  name: 'ErrorSummary',
  sets: errorSummarySets,
  reference: errorSummaryReference,
};
