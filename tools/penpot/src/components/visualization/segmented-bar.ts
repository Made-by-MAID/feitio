import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, Paint, RectNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { mixPaint } from '../feedback-status/mix-paint.ts';

type Part = { readonly label: string; readonly value: number; readonly tone: string };

const wholes: Record<string, { readonly label: string; readonly parts: readonly Part[] }> = {
  three: {
    label: 'Posts by stage',
    parts: [
      { label: 'Published', value: 12, tone: 'ink' },
      { label: 'Scheduled', value: 5, tone: 'accent' },
      { label: 'Drafts', value: 3, tone: 'soft' },
    ],
  },
  // Past the fifth part the rest add up into "Other".
  five: {
    label: 'Visits by source',
    parts: [
      { label: 'LinkedIn', value: 8, tone: 'ok' },
      { label: 'Board', value: 5, tone: 'warn' },
      { label: 'Email', value: 4, tone: 'error' },
      { label: 'Blog', value: 2, tone: 'ink' },
      { label: 'Other', value: 1, tone: 'other' },
    ],
  },
};

const width = 400;

/** A part's colour: ink, soft, the accent, a status, or "other" (ink at 30% on the paper). */
function toneOf(theme: Theme, tone: string): Paint {
  if (tone === 'other') return mixPaint(theme.color('text'), 0.3, theme.color('surface'));
  return theme.color({ ink: 'text', soft: 'text-soft' }[tone] ?? tone);
}

function shares(parts: readonly Part[]): { part: Part; start: number; share: number }[] {
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  let start = 0;
  return parts.map((part) => {
    const share = part.value / total;
    const placed = { part, start, share };
    start += share;
    return placed;
  });
}

function legendItem(theme: Theme, part: Part, share: number): FrameNode {
  const words = theme.text('ui-small', 'text');
  const key = 0.65 * words.size;
  // The key sits on the baseline: its foot where the letters stand in its line.
  const baseline = (words.size * words.lineHeight) / 2 + words.size * 0.275;
  return frame(
    part.label,
    part.label,
    [
      frame('key', 'key', [], {
        h: 'fix',
        v: 'fix',
        width: key,
        height: key,
        fill: toneOf(theme, part.tone),
        margin: [baseline - key, theme.num('space.1').value, 0, 0],
      }),
      text('words', `${part.label} ${part.value} · ${Math.round(share * 100)}%`, words),
    ],
    { layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

function segmentedBar(theme: Theme, whole: string): FrameNode {
  const { label, parts } = wholes[whole] ?? { label: '', parts: [] };
  const placed = shares(parts);
  const height = theme.num('space.4').value;
  const rects: RectNode[] = placed.map(({ part, start, share }) => ({
    kind: 'rect',
    key: part.label,
    name: part.label,
    h: 'fix',
    v: 'fix',
    width: share * width,
    height,
    at: { x: start * width, y: 0 },
    fill: toneOf(theme, part.tone),
  }));
  return frame(
    'segmented-bar',
    'SegmentedBar',
    [
      text('caption', label, theme.text('ui-small-bold', 'text')),
      frame('rail', 'rail', rects, {
        h: 'fix',
        v: 'fix',
        width,
        height,
        fill: theme.color('line'),
        radius: corners(theme),
        clip: true,
      }),
      frame(
        'legend',
        'legend',
        placed.map(({ part, share }) => legendItem(theme, part, share)),
        {
          h: 'fix',
          width,
          layout: flex('row', theme.num('space.4'), [px(0), px(0), px(0), px(0)], {
            wrap: true,
            crossGap: theme.num('space.2'),
          }),
        },
      ),
    ],
    {
      h: 'fix',
      width,
      layout: flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** SegmentedBar: one whole in parts side by side, then the legend with each name, number and share; three parts, or five with "Other". */
export function segmentedBarSet(theme: Theme): ComponentSet {
  const variants = Object.keys(wholes).map((whole) => ({
    props: [whole],
    design: segmentedBar(theme, whole),
  }));
  return {
    key: 'segmented-bar',
    name: 'SegmentedBar',
    properties: ['Parts'],
    variants,
    width: 900,
  };
}

function segmentedBarReference(
  setKey: string,
  [whole = 'three']: readonly string[],
): string | undefined {
  if (setKey !== 'segmented-bar') return undefined;
  const { label, parts } = wholes[whole] ?? { label: '', parts: [] };
  const placed = shares(parts);
  const rects = placed
    .map(
      ({ part, start, share }) =>
        `<rect x="${start * 100}%" width="${share * 100}%" height="100%" data-tone="${part.tone}" />`,
    )
    .join('');
  const items = placed
    .map(
      ({ part, share }) =>
        `<li><span class="key" data-tone="${part.tone}"></span>${part.label} <span class="number">${part.value} · ${Math.round(share * 100)}%</span></li>`,
    )
    .join('');
  return `<figure class="feitio-segmented-bar" data-ref style="width: ${width}px"><figcaption>${label}</figcaption><span class="rail"><svg aria-hidden="true" focusable="false">${rects}</svg></span><ul class="legend">${items}</ul></figure>`;
}

export const segmentedBarComponent: ComponentDefinition = {
  name: 'SegmentedBar',
  sets: (kit: Kit) => [segmentedBarSet(kit.theme)],
  reference: segmentedBarReference,
};
