import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode, RectNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

type Kind = 'progress' | 'unknown' | 'value';

const samples: Record<Kind, { label: string; share: number; at: number; number?: string }> = {
  progress: { label: '3 of 5 texts written', share: 0.6, at: 0 },
  // Unknown: a quarter of the rail, standing a third in (where it rests with less motion asked).
  unknown: { label: 'Making the art…', share: 0.25, at: 0.3 },
  value: { label: 'Hacker News', share: 0.81, at: 0, number: '0.81' },
};
const widths: Record<Kind, number> = { progress: 320, unknown: 320, value: 400 };

/** The rail: a soft track, its fill a rect cut by the rail's corners, in ink or a status. */
export function rail(
  theme: Theme,
  width: number,
  height: number,
  fill: { share: number; at?: number; ink: string },
): FrameNode {
  const known = width;
  const piece: RectNode = {
    kind: 'rect',
    key: 'fill',
    name: 'fill',
    h: 'fix',
    v: 'fix',
    width: known * fill.share,
    height,
    at: { x: known * (fill.at ?? 0), y: 0 },
    fill: theme.color(fill.ink),
  };
  return frame('rail', 'rail', [piece], {
    h: 'fix',
    width,
    v: 'fix',
    height,
    fill: theme.color('line'),
    radius: corners(theme),
    clip: true,
  });
}

function progressBar(theme: Theme, kind: Kind, tone: string, size: string): FrameNode {
  const sample = samples[kind];
  const width = widths[kind];
  const height = size === 'small' ? theme.num('space.1').value * 1.5 : theme.num('space.2').value;
  const ink = tone === 'ink' ? 'text' : tone;
  const words = theme.text('ui-small', 'text');
  if (kind === 'value') {
    const label = theme.num('measure.column-narrow').value;
    const gap = theme.num('space.3');
    const least = 3 * words.size;
    const number = frame(
      'number',
      'number',
      [text('value', sample.number ?? '', theme.text('ui-small-bold', 'text'))],
      { minW: least, layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], { justify: 'end' }) },
    );
    // The rail takes what the name and the number leave.
    const railWidth = width - label - least - 2 * gap.value;
    const children: DesignNode[] = [
      text('label', sample.label, words, { h: 'fix', width: label }),
      rail(theme, railWidth, height, { share: sample.share, ink }),
      number,
    ];
    return frame('progress', 'ProgressBar', children, {
      h: 'fix',
      width,
      layout: flex('row', gap, [px(0), px(0), px(0), px(0)], { align: 'center' }),
    });
  }
  return frame(
    'progress',
    'ProgressBar',
    [
      text('label', sample.label, words),
      rail(theme, width, height, { share: sample.share, at: sample.at, ink }),
    ],
    {
      h: 'fix',
      width,
      layout: flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

const kinds: readonly Kind[] = ['progress', 'unknown', 'value'];
const tones = ['ink', 'ok', 'warn', 'error'];

/** ProgressBar: how much is done, with its words; unknown (a piece going back and forth); or a number drawn, with the number beside it; in ink or a status, medium or small. */
export function progressBarSet(theme: Theme): ComponentSet {
  const variants = kinds.flatMap((kind) =>
    tones.flatMap((tone) =>
      ['medium', 'small'].map((size) => ({
        props: [kind, tone, size],
        design: progressBar(theme, kind, tone, size),
      })),
    ),
  );
  return {
    key: 'progress-bar',
    name: 'ProgressBar',
    properties: ['Kind', 'Tone', 'Size'],
    variants,
    width: 1400,
  };
}

// The HTML Feitio renders for each variant (ProgressBar.astro); the unknown piece stands where it rests.

function progressBarReference(
  setKey: string,
  [kind = 'progress', tone = 'ink', size = 'medium']: readonly string[],
): string | undefined {
  if (setKey !== 'progress-bar') return undefined;
  const known = kind as Kind;
  const sample = samples[known];
  const attrs = [
    kind === 'value' ? ' data-variant="value"' : '',
    tone === 'ink' ? '' : ` data-tone="${tone}"`,
    size === 'small' ? ' data-size="small"' : '',
    kind === 'unknown' ? ' data-state="unknown"' : '',
  ].join('');
  const role = kind === 'value' ? 'meter' : 'progressbar';
  const still = kind === 'unknown' ? ' style="animation: none"' : '';
  const number = sample.number ? `<span class="number">${sample.number}</span>` : '';
  return `<div class="feitio-progress" data-ref role="${role}" aria-label="${sample.label}"${attrs} style="width: ${widths[known]}px"><span class="label">${sample.label}</span><span class="rail"><svg class="fill" aria-hidden="true" focusable="false"${still}><rect height="100%" width="${sample.share * 100}%" /></svg></span>${number}</div>`;
}

export const progressBarComponent: ComponentDefinition = {
  name: 'ProgressBar',
  sets: (kit: Kit) => [progressBarSet(kit.theme)],
  reference: progressBarReference,
};
