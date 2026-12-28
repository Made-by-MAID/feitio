import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { Bound, DesignNode, FrameNode, TextStyle } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { buttonDesign } from './button.ts';
import { inputBox } from './input-box.ts';

/** Alegreya Sans' ascent and descent per px of font size: where its baseline sits in a line box. */
const ascent = 0.9;
const descent = 0.3;

function baseline(style: TextStyle): number {
  return (
    (style.size * style.lineHeight - style.size * (ascent + descent)) / 2 + style.size * ascent
  );
}

const states = ['pending', 'refusing', 'accepted', 'refused'] as const;

const tags: Record<string, { tone: string; words: string }> = {
  pending: { tone: 'warn', words: 'Waiting for you' },
  refusing: { tone: 'warn', words: 'Waiting for you' },
  accepted: { tone: 'ok', words: 'Accepted' },
  refused: { tone: 'error', words: 'Refused' },
};

const records: Record<string, string> = {
  accepted: 'Accepted by you, Tue 22 Dec at 10:14',
  refused: 'Refused: “That week is full”',
};

function none(): [Bound<number>, Bound<number>, Bound<number>, Bound<number>] {
  return [px(0), px(0), px(0), px(0)];
}

/** The card's words: the UI face at the small size, with the reading line height the page gives it. */
function cardText(theme: Theme, ink: string, bold = false): TextStyle {
  const style = theme.text('caption', ink);
  return bold
    ? { ...style, weight: theme.text('ui-small-bold', ink).weight, typography: undefined }
    : style;
}

/** A small status Tag: the word on its status ground, no icon, the tight line. */
function statusTag(theme: Theme, tone: string, words: string, top: number): FrameNode {
  const block = theme.num('inset.word-block');
  const inline = theme.num('inset.word');
  return frame('tag', 'Tag', [text('label', words, theme.text('tag-medium', tone))], {
    layout: flex('row', theme.num('space.1'), [block, inline, block, inline], { align: 'center' }),
    fill: theme.color(`${tone}-surface`),
    stroke: line(theme, theme.color(tone)),
    radius: corners(theme),
    // The head lines its words up on their baseline; the margin also keeps the tag's line inside.
    margin: [top, 1, 1, 1],
  });
}

function head(theme: Theme, state: string): FrameNode {
  const title = cardText(theme, 'text', true);
  const tagStyle = theme.text('tag-medium', 'text');
  const border = theme.num('border.width').value;
  const tagBaseline = border + theme.num('inset.word-block').value + baseline(tagStyle);
  const tag = tags[state] as { tone: string; words: string };
  return frame(
    'head',
    'head',
    [
      text('title', 'Move “Pinned versions” to Tuesday', title),
      statusTag(theme, tag.tone, tag.words, baseline(title) - tagBaseline + border),
    ],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.2'), none(), { justify: 'space-between' }),
    },
  );
}

/** A line of the list, with the browser's disc in the 1.2em before it, at the middle of the small letters. */
function changeLine(theme: Theme, key: string, words: string): FrameNode {
  const style = theme.text('caption', 'text');
  const disc = 0.3 * style.size;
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
        fill: theme.color('text'),
        // The disc's middle sits at half the x-height over the baseline; a space's width before the words.
        margin: [baseline(style) - 0.25 * style.size - disc / 2, 0.45 * style.size, 0, 0],
      },
    ],
    {
      h: 'fix',
      width: 1.2 * style.size,
      layout: flex('row', px(0), none(), { justify: 'end' }),
    },
  );
  return frame(key, key, [marker, text('words', words, style)], {
    layout: flex('row', px(0), none()),
  });
}

/** What changes, one line each. */
function changes(theme: Theme): FrameNode {
  return frame(
    'changes',
    'changes',
    [
      changeLine(theme, 'from', 'From Thu 17 Dec, 09:00'),
      changeLine(theme, 'to', 'To Tue 22 Dec, 09:00'),
    ],
    { layout: flex('column', px(0), none()) },
  );
}

function actions(theme: Theme, check: Icon): FrameNode {
  const edge = [1, 1, 1, 1] as const;
  return frame(
    'actions',
    'actions',
    [
      {
        ...buttonDesign(theme, check, 'primary', 'small', false, 'default', 'Accept'),
        key: 'accept',
        margin: edge,
      },
      {
        ...buttonDesign(theme, check, 'default', 'small', false, 'default', 'Refuse'),
        key: 'refuse',
        margin: edge,
      },
    ],
    // Each button's line sits in a margin of its width, so the gap is the CSS one.
    { layout: flex('row', theme.num('space.2'), none()) },
  );
}

/** The one-line reason Refuse opens: its label, the field (focused, it has just opened) and Refuse. */
function reason(theme: Theme, check: Icon): FrameNode {
  const border = theme.num('border.width').value;
  const field = {
    ...inputBox(theme, 'focus', [], {
      h: 'fill',
      minH: theme.num('control.min-size-small').value - 2 * border,
    }),
    margin: [1, 1, 1, 1] as const,
  };
  return frame(
    'reason',
    'reason',
    [
      text('label', 'Why refuse? (optional)', theme.text('ui-small-bold', 'text')),
      frame(
        'line',
        'line',
        [
          field,
          {
            ...buttonDesign(theme, check, 'default', 'small', false, 'default', 'Refuse'),
            key: 'refuse',
            margin: [1, 1, 1, 1],
          },
        ],
        { h: 'fill', layout: flex('row', theme.num('space.2'), none()) },
      ),
    ],
    { h: 'fill', layout: flex('column', theme.num('space.1'), none()) },
  );
}

function proposal(theme: Theme, check: Icon, state: string): FrameNode {
  const waiting = state === 'pending' || state === 'refusing';
  const inset = theme.num('space.3');
  const children: DesignNode[] = [
    head(theme, state),
    changes(theme),
    ...(waiting ? [actions(theme, check)] : []),
    ...(state === 'refusing' ? [reason(theme, check)] : []),
    ...(waiting ? [] : [text('record', records[state] ?? '', cardText(theme, 'text-soft'))]),
  ];
  return frame('proposal', 'ProposalCard', children, {
    h: 'fix',
    // 400 in the CSS here, the line included; the line sits outside the board.
    width: 398,
    layout: flex('column', theme.num('space.2'), [inset, inset, inset, inset]),
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color(waiting ? 'text' : 'line')),
    radius: corners(theme),
    ...(waiting ? { shadows: [theme.shadow('lift')] } : {}),
  });
}

/** ProposalCard: waiting (lifted paper, Accept its one orange), asking the reason, then the record once accepted or refused. */
export function proposalCardSet(theme: Theme, check: Icon): ComponentSet {
  const variants = states.map((state) => ({
    props: [state],
    design: proposal(theme, check, state),
  }));
  return {
    key: 'proposal-card',
    name: 'ProposalCard',
    properties: ['Status'],
    variants,
    width: 900,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function proposalMarkup([state = 'pending']: readonly string[]): string {
  const waiting = state === 'pending' || state === 'refusing';
  const tag = tags[state] as { tone: string; words: string };
  const status = waiting ? 'pending' : state;
  const buttons = waiting
    ? '<div class="actions"><button type="button" class="feitio-button" data-variant="primary" data-size="small" data-decide="accept">Accept</button><button type="button" class="feitio-button" data-size="small" data-decide="refuse">Refuse</button></div>'
    : '';
  const form =
    state === 'refusing'
      ? `<form class="reason"><label class="feitio-label" for="r">Why refuse? (optional)</label><div class="line"><input class="feitio-input" type="text" id="r" style="${focusStyle}"><button type="submit" class="feitio-button" data-size="small">Refuse</button></div></form>`
      : '';
  const record = waiting ? '' : `<p class="record">${records[state]}</p>`;
  return `<article class="feitio-proposal" data-ref data-status="${status}" style="width: 400px"><div class="head"><strong>Move “Pinned versions” to Tuesday</strong><span class="feitio-tag" data-status="${tag.tone}" data-size="small">${tag.words}</span></div><ul class="changes"><li>From Thu 17 Dec, 09:00</li><li>To Tue 22 Dec, 09:00</li></ul>${buttons}${form}${record}</article>`;
}

function proposalCardSets(kit: Kit) {
  return [proposalCardSet(kit.theme, kit.icon('check'))];
}

function proposalCardReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'proposal-card' ? proposalMarkup(props) : undefined;
}

export const proposalCardComponent: ComponentDefinition = {
  name: 'ProposalCard',
  sets: proposalCardSets,
  reference: proposalCardReference,
};
