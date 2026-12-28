import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { buttonSet } from '../actions-inputs/button.ts';

/** Side by side when there is room for two columns of 15rem, stacked below it. */
const widths: Record<string, number> = { wide: 640, narrow: 320 };

const sides = {
  do: {
    verdict: 'Do',
    icon: 'check',
    ink: 'ok',
    buttons: ['Publish'],
    why: 'One primary action: the eye knows where to go.',
  },
  dont: {
    verdict: 'Don’t',
    icon: 'close',
    ink: 'error',
    buttons: ['Publish', 'Save'],
    why: 'Two primaries compete, and neither stands out.',
  },
} as const;

type Side = keyof typeof sides;

function primary(theme: Theme, check: Icon, word: string, key: string): FrameNode {
  const design = buttonSet(theme, check).variants.find(
    (v) => v.props.join() === ['primary', 'medium', 'no', 'default'].join(),
  )?.design as FrameNode;
  const label = design.children[0];
  return { ...design, key, children: label ? [{ ...label, text: word } as typeof label] : [] };
}

function side(
  theme: Theme,
  icons: ReadonlyMap<string, Icon>,
  which: Side,
  layout: string,
): FrameNode {
  const { verdict, icon, ink, buttons, why } = sides[which];
  const check = icons.get('check') as Icon;
  const room = theme.num('space.4');
  const verdictRow = frame(
    'verdict',
    'verdict',
    [
      iconDesign(icons.get(icon) as Icon, 21.6, theme.color(ink), { instance: true }),
      text('word', verdict, theme.text('ui-small-bold', ink)),
    ],
    {
      h: 'fill',
      layout: flex(
        'row',
        theme.num('space.2'),
        [theme.num('space.2'), theme.num('space.3'), theme.num('space.2'), theme.num('space.3')],
        { align: 'center' },
      ),
      fill: theme.color(`${ink}-surface`),
    },
  );
  const demo = frame(
    'demo',
    'demo',
    buttons.map((word, i) => primary(theme, check, word, `button-${i + 1}`)),
    {
      h: 'fill',
      layout: flex('row', theme.num('space.2'), [room, room, room, room], {
        align: 'center',
        wrap: true,
        crossGap: theme.num('space.2'),
      }),
    },
  );
  const whyText = frame(
    'why',
    'why',
    [text('why', why, theme.text('ui-small', 'text-soft'), { h: 'fill' })],
    {
      h: 'fill',
      layout: flex('column', px(0), [px(0), room, room, room]),
    },
  );
  const border = theme.num('border.width').value;
  const wide = layout === 'wide';
  const gap = theme.num('space.4').value;
  const total = widths[layout] ?? 640;
  return frame(which, which === 'do' ? 'do' : 'don’t', [verdictRow, demo, whyText], {
    h: 'fix',
    // A column of the grid, its line included; the line sits outside the board.
    width: (wide ? (total - gap) / 2 : total) - 2 * border,
    ...(wide ? { v: 'fill' as const } : {}),
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
    stroke: line(theme, theme.color('line')),
    radius: corners(theme),
    clip: true,
  });
}

function doDont(theme: Theme, icons: ReadonlyMap<string, Icon>, layout: string): FrameNode {
  const wide = layout === 'wide';
  const border = theme.num('border.width').value;
  // Lines sit outside the sides: the gap between their boards counts them.
  const gap = { ...theme.num('space.4'), value: theme.num('space.4').value + 2 * border };
  return frame(
    'do-dont',
    'DoDont',
    [side(theme, icons, 'do', layout), side(theme, icons, 'dont', layout)],
    {
      h: 'fix',
      width: widths[layout] ?? 640,
      // Room for the sides' lines, which sit outside their boards.
      layout: flex(wide ? 'row' : 'column', gap, [px(border), px(border), px(border), px(border)]),
    },
  );
}

/** DoDont: the right way (moss) and the wrong way (wine), each with its verdict, its example and its why; side by side, or stacked when narrow. */
export function doDontSet(theme: Theme, icons: ReadonlyMap<string, Icon>): ComponentSet {
  const variants = ['wide', 'narrow'].map((layout) => ({
    props: [layout],
    design: doDont(theme, icons, layout),
  }));
  return { key: 'do-dont', name: 'DoDont', properties: ['Layout'], variants, width: 1100 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function sideMarkup(which: Side): string {
  const { verdict, icon, buttons, why } = sides[which];
  const demo = buttons
    .map((word) => `<button class="feitio-button" data-variant="primary">${word}</button>`)
    .join('');
  return `<div class="${which}"><p class="verdict">${iconMarkup(icon)}${verdict}</p><div class="demo">${demo}</div><p class="why">${why}</p></div>`;
}

function doDontMarkup([layout = 'wide']: readonly string[]): string {
  return `<div class="pair feitio-dodont" data-ref style="width: ${widths[layout] ?? 640}px">${sideMarkup('do')}${sideMarkup('dont')}</div>`;
}

function doDontSets(kit: Kit) {
  return [doDontSet(kit.theme, new Map(kit.icons.map((i) => [i.name, i])))];
}

function doDontReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'do-dont' ? doDontMarkup(props) : undefined;
}

export const doDontComponent: ComponentDefinition = {
  name: 'DoDont',
  sets: doDontSets,
  reference: doDontReference,
};
