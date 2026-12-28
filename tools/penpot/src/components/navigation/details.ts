import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { none, outlineRing, restyle } from './parts.ts';

const question = 'What is the time zone?';
const answer = 'Reminders go out at the local time of the place you set in Settings.';

/** The summary: bold, underlined like a link, in the orange made for text, after the arrow that turns. */
function summary(theme: Theme, arrow: Icon, focused: boolean): FrameNode {
  const style = restyle(theme.text('caption', 'accent-strong'), { weight: 700, underline: true });
  return frame(
    'summary',
    'summary',
    [
      iconDesign(arrow, 16, theme.color('accent-strong'), { instance: true }),
      text('words', question, style),
    ],
    {
      layout: flex('row', theme.num('space.2'), none(), { align: 'center' }),
      minH: 40,
      ...(focused ? outlineRing(theme) : {}),
    },
  );
}

function details(theme: Theme, closed: Icon, open: Icon, state: string): FrameNode {
  const opened = state === 'open';
  // The content lines up with the summary's words: past the 1em arrow and its gap.
  const content = frame(
    'content',
    'content',
    [text('text', answer, theme.text('caption', 'text'), { h: 'fill' })],
    {
      h: 'fill',
      layout: flex('column', theme.num('space.3'), [
        theme.num('space.2'),
        px(0),
        px(0),
        px(16 + theme.num('space.2').value),
      ]),
    },
  );
  return frame(
    'details',
    'Details',
    [summary(theme, opened ? open : closed, state === 'focus'), ...(opened ? [content] : [])],
    { h: 'fix', width: 360, layout: flex('column', px(0), none()) },
  );
}

/** Details: a passage the person opens if they want: closed, open (the arrow turned down), with the keyboard on it. */
export function detailsSet(theme: Theme, closed: Icon, open: Icon): ComponentSet {
  const variants = ['closed', 'open', 'focus'].map((state) => ({
    props: [state],
    design: details(theme, closed, open, state),
  }));
  return { key: 'details', name: 'Details', properties: ['State'], variants, width: 1200 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function detailsMarkup([state]: readonly string[]): string {
  const open = state === 'open' ? ' open' : '';
  const focus = state === 'focus' ? ` style="${focusStyle}"` : '';
  return `<details class="feitio-details" data-ref${open} style="width: 360px"><summary${focus}>${iconMarkup('chevron-right')}${question}</summary><div class="content"><p style="margin: 0">${answer}</p></div></details>`;
}

function detailsSets(kit: Kit) {
  return [detailsSet(kit.theme, kit.icon('chevron-right'), kit.icon('chevron-down'))];
}

function detailsReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'details' ? detailsMarkup(props) : undefined;
}

export const detailsComponent: ComponentDefinition = {
  name: 'Details',
  sets: detailsSets,
  reference: detailsReference,
};
