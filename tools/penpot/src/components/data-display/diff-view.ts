import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { restyled } from './parts.ts';

const width = 560;
/** A character of the browser's monospace at 16px (SF Mono, Menlo: 0.6 of the em). */
const ch = 9.6;

type Line = {
  readonly kind: 'same' | 'removed' | 'added';
  readonly n: number;
  readonly text: string;
};
const folded: readonly Line[] = [
  { kind: 'same', n: 1, text: 'Feitio is a design system' },
  { kind: 'same', n: 2, text: 'for people who' },
  { kind: 'same', n: 3, text: 'read slowly' },
  { kind: 'same', n: 4, text: 'and write by hand.' },
];
const shown: readonly Line[] = [
  { kind: 'same', n: 5, text: 'Every value is a token.' },
  { kind: 'removed', n: 6, text: 'It ships 40 icons.' },
  { kind: 'added', n: 6, text: 'It ships 54 icons.' },
  { kind: 'added', n: 7, text: 'Night is designed apart.' },
  { kind: 'same', n: 8, text: 'Read the guidelines first.' },
];
const signs = { same: '', removed: '−', added: '+' } as const;

/**
 * The lines' words. Feitio writes them in the browser's monospace, which the Penpot files do not carry:
 * Alegreya Sans stands in, at the same size and line, in the same columns.
 */
function words(theme: Theme, colour: string, heavy = false) {
  const weight = heavy
    ? theme.num('font-weight.heavy').value
    : theme.num('font-weight.medium').value;
  return restyled(theme, 'caption', colour, { weight });
}

function diffLine(theme: Theme, item: Line, index: number): FrameNode {
  const tone = item.kind === 'removed' ? 'error' : item.kind === 'added' ? 'ok' : undefined;
  return frame(
    `line-${index}`,
    `${item.kind} ${item.n}`,
    [
      frame('n', 'number', [text('n', String(item.n), words(theme, 'text-soft'))], {
        h: 'fix',
        width: 4 * ch,
        layout: flex('row', px(0), [px(0), theme.num('space.2'), px(0), px(0)], { justify: 'end' }),
      }),
      frame(
        'sign',
        'sign',
        item.kind === 'same'
          ? []
          : [text('sign', signs[item.kind], words(theme, tone as string, true))],
        {
          h: 'fix',
          width: 2 * ch,
          minH: 25.6,
          layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]),
        },
      ),
      text('t', item.text, words(theme, 'text'), { h: 'fill' }),
    ],
    {
      h: 'fill',
      layout: flex('row', px(0), [px(0), theme.num('space.3'), px(0), px(0)]),
      ...(tone ? { fill: theme.color(`${tone}-surface`) } : {}),
    },
  );
}

function fold(theme: Theme): FrameNode {
  const block = theme.num('space.1');
  const inline = theme.num('space.3');
  return frame(
    'fold',
    'fold',
    [text('summary', `${folded.length} lines unchanged`, theme.text('ui-small-bold', 'text-soft'))],
    {
      h: 'fill',
      layout: flex('row', px(0), [block, inline, block, inline]),
      fill: theme.color('surface-raised'),
    },
  );
}

function diffView(theme: Theme, state: string): FrameNode {
  if (state === 'same') {
    return frame(
      'diff-same',
      'DiffView',
      [text('same', 'The two texts are the same.', theme.text('body', 'text-soft'))],
      { h: 'fix', width, layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
    );
  }
  const open = state === 'unfolded';
  const lines = [...(open ? folded : []), ...shown];
  return frame(
    'diff',
    'DiffView',
    [fold(theme), ...lines.map((item, i) => diffLine(theme, item, i))],
    {
      h: 'fix',
      width: width - 2 * theme.num('border.width').value,
      layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
      stroke: line(theme, theme.color('line')),
      radius: corners(theme),
      clip: true,
    },
  );
}

/** DiffView: two versions line by line, what left in wine with its −, what came in moss with its +; the rest folded or unfolded; or the same text. */
export function diffViewSet(theme: Theme): ComponentSet {
  const variants = ['folded', 'unfolded', 'same'].map((state) => ({
    props: [state],
    design: diffView(theme, state),
  }));
  return { key: 'diff-view', name: 'DiffView', properties: ['State'], variants, width: 1240 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function lineMarkup(item: Line): string {
  const head = `<div class="line" data-kind="${item.kind}"><span class="n" aria-hidden="true">${item.n}</span><span class="sign" aria-hidden="true">${signs[item.kind]}</span>`;
  if (item.kind === 'removed') {
    return `${head}<del class="t"><span class="feitio-visually-hidden">Removed: </span>${item.text}</del></div>`;
  }
  if (item.kind === 'added') {
    return `${head}<ins class="t"><span class="feitio-visually-hidden">Added: </span>${item.text}</ins></div>`;
  }
  return `${head}<span class="t">${item.text}</span></div>`;
}

function diffViewMarkup([state]: readonly string[]): string {
  if (state === 'same') {
    return `<p class="feitio-diff-same" data-ref style="width: ${width}px">The two texts are the same.</p>`;
  }
  const foldHtml = `<details class="fold"${state === 'unfolded' ? ' open' : ''}><summary>${folded.length} lines unchanged</summary>${folded.map(lineMarkup).join('')}</details>`;
  return `<div class="feitio-diff" data-ref role="group" aria-label="Changes to the text" style="width: ${width}px">${foldHtml}${shown.map(lineMarkup).join('')}</div>`;
}

function diffViewSets(kit: Kit) {
  return [diffViewSet(kit.theme)];
}

function diffViewReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'diff-view' ? diffViewMarkup(props) : undefined;
}

export const diffViewComponent: ComponentDefinition = {
  name: 'DiffView',
  sets: diffViewSets,
  reference: diffViewReference,
};
