import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { buttonSet } from '../actions-inputs/button.ts';
import { codeBlock, codeBlockMarkup } from './code-block.ts';
import { focusRing } from './samples.ts';

const width = 560;
const title = 'Primary and default';
const description = 'One primary action per screen; the others in ink.';

type Icons = { readonly check: Icon; readonly chevronRight: Icon; readonly chevronDown: Icon };

/** The live part: Feitio's own Buttons, a primary and a default one. */
function live(theme: Theme, check: Icon): FrameNode {
  const buttons = buttonSet(theme, check).variants;
  function button(look: string, key: string, word: string): FrameNode {
    const design = buttons.find((v) => v.props.join() === [look, 'medium', 'no', 'default'].join())
      ?.design as FrameNode;
    const label = design.children[0];
    return { ...design, key, children: label ? [{ ...label, text: word } as typeof label] : [] };
  }
  return frame(
    'live',
    'live',
    [button('primary', 'save', 'Save'), button('default', 'cancel', 'Cancel')],
    {
      h: 'fill',
      layout: flex(
        'row',
        theme.num('space.3'),
        [theme.num('space.5'), theme.num('space.4'), theme.num('space.5'), theme.num('space.4')],
        { align: 'center', wrap: true, crossGap: theme.num('space.3') },
      ),
    },
  );
}

/** "Show code": a link-coloured, underlined summary with its chevron, turned down when open. */
function summary(theme: Theme, icons: Icons, state: string): FrameNode {
  const ink = theme.color('accent-strong');
  return frame(
    'summary',
    'summary',
    [
      iconDesign(state === 'open' ? icons.chevronDown : icons.chevronRight, 16, ink, {
        instance: true,
      }),
      text('label', 'Show code', {
        ...theme.text('ui-small-bold', 'accent-strong'),
        underline: true,
      }),
    ],
    {
      layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
      minH: 40,
      margin: [theme.num('space.2').value, 0, 0, 0],
      // Filled with the page, so Penpot draws the ring around the board, not around its words.
      ...(state === 'focus'
        ? { fill: theme.color('surface'), ...focusRing(theme, { lined: false }) }
        : {}),
    },
  );
}

function example(theme: Theme, icons: Icons, state: string): FrameNode {
  const inset = theme.num('space.3');
  const side = theme.num('space.4');
  const about = frame(
    'about',
    'about',
    [
      text('title', title, theme.text('ui-body-bold', 'text'), { h: 'fill' }),
      text('description', description, theme.text('ui-small', 'text-soft'), {
        h: 'fill',
        margin: [theme.num('space.1').value, 0, 0, 0],
      }),
      summary(theme, icons, state),
      ...(state === 'open'
        ? [
            {
              ...codeBlock(theme, icons.check, 'html', 'default'),
              h: 'fill' as const,
              margin: [theme.num('space.2').value, 0, 0, 0] as const,
            },
          ]
        : []),
    ],
    { h: 'fill', layout: flex('column', px(0), [inset, side, inset, side]) },
  );
  // The border-top of the about part: a hairline in the flow.
  const hairline = frame('hairline', 'hairline', [], {
    h: 'fill',
    v: 'fix',
    height: theme.num('border.width').value,
    fill: theme.color('line'),
  });
  return frame('example', 'Example', [live(theme, icons.check), hairline, about], {
    h: 'fix',
    // 560 in the CSS, line included; the line sits outside the board.
    width: width - 2 * theme.num('border.width').value,
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
    stroke: line(theme, theme.color('line')),
    radius: corners(theme),
  });
}

/** Example: the live component on top, its title, its why and "Show code" under a hairline; closed, focused, or open on its CodeBlock. */
export function exampleSet(theme: Theme, icons: Icons): ComponentSet {
  const variants = ['closed', 'focus', 'open'].map((state) => ({
    props: [state],
    design: example(theme, icons, state),
  }));
  return { key: 'example', name: 'Example', properties: ['State'], variants, width: 1900 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function exampleMarkup([state]: readonly string[]): string {
  const summaryStyle = state === 'focus' ? ` style="${focusStyle}"` : '';
  return `<div class="feitio-example" data-ref style="width: ${width}px"><div class="live"><button class="feitio-button" data-variant="primary">Save</button><button class="feitio-button">Cancel</button></div><div class="about"><h3 id="primary-and-default">${title}</h3><p>${description}</p><details${state === 'open' ? ' open' : ''}><summary${summaryStyle}>${iconMarkup('chevron-right')}Show code</summary>${codeBlockMarkup(['html', 'default'], null).replace(' data-ref', '')}</details></div></div>`;
}

function exampleSets(kit: Kit) {
  return [
    exampleSet(kit.theme, {
      check: kit.icon('check'),
      chevronRight: kit.icon('chevron-right'),
      chevronDown: kit.icon('chevron-down'),
    }),
  ];
}

function exampleReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'example' ? exampleMarkup(props) : undefined;
}

export const exampleComponent: ComponentDefinition = {
  name: 'Example',
  sets: exampleSets,
  reference: exampleReference,
};
