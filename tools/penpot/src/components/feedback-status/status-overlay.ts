import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { drawnPath } from './drawn-path.ts';
import { mixPaint } from './mix-paint.ts';
import { trimPath } from './trim-path.ts';

/** StatusOverlay's drawings on its 48 grid (StatusOverlay.astro). */
const strokes: Record<string, readonly string[]> = {
  loading: [
    'M24 7 C34 6.5 41.5 14 41 24 C40.6 33 33 41 24 41.2',
    'M25.5 41 C14.5 41.6 6.8 33.5 7.2 23.6 C7.6 14 14.6 7.4 23 6.4',
  ],
  ok: ['M13 25 L21 33.5', 'M19.5 34 L36 14.5'],
  error: ['M15 15 L33.5 33', 'M33 14.5 L15.5 33.5'],
};
const labels: Record<string, string> = { loading: 'Saving…', ok: 'Saved', error: 'Not saved' };
const inks: Record<string, string> = { loading: 'text', ok: 'ok', error: 'error' };

const host = { width: 320, height: 160 };
const content = {
  title: 'Weekly report',
  text: '12 posts this week, 3 still in drafts. The next one goes out on Monday.',
};

/** The drawing, 3rem: the two arcs of loading at rest (each shows its first 62%), the check or the X drawn whole. */
function drawing(theme: Theme, state: string): FrameNode {
  const paint = theme.color(inks[state] as string);
  const lines = (strokes[state] ?? []).map((d, i) =>
    drawnPath(`stroke-${i}`, state === 'loading' ? trimPath(d, 0.62) : d, paint, 2.2),
  );
  return frame('drawing', state, lines, { h: 'fix', v: 'fix', width: 48, height: 48 });
}

function overlay(theme: Theme, state: string, width: number, height: number): FrameNode {
  return frame(
    'status',
    'status',
    [
      drawing(theme, state),
      text('label', labels[state] as string, theme.text('ui-small-bold', 'text')),
    ],
    {
      h: 'fix',
      v: 'fix',
      width,
      height,
      fill: mixPaint(theme.color('surface'), 0.72),
      radius: corners(theme),
      layout: flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: 'center',
      }),
    },
  );
}

/** A container (a card of Feitio's paper) with the status over it, or without one when idle. */
function statusHost(theme: Theme, state: string): FrameNode {
  const border = theme.num('border.width').value;
  const width = host.width - 2 * border;
  const height = host.height - 2 * border;
  const inset = theme.num('space.4');
  const card = frame(
    'content',
    'content',
    [
      text('title', content.title, { ...theme.text('ui-body-bold', 'text') }),
      text('text', content.text, theme.text('caption', 'text-soft'), { h: 'fill' }),
    ],
    {
      h: 'fix',
      width,
      layout: flex('column', theme.num('space.2'), [inset, inset, inset, inset]),
    },
  );
  const children: DesignNode[] = [
    card,
    ...(state === 'idle' ? [] : [overlay(theme, state, width, height)]),
  ];
  return frame('host', 'StatusOverlay', children, {
    h: 'fix',
    v: 'fix',
    width,
    height,
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('line')),
    radius: corners(theme),
    clip: true,
  });
}

/** StatusOverlay: the feedback on the container itself: idle, loading (faded, the stroke turning), ok (a check drawn), error (an X drawn). */
export function statusOverlaySet(theme: Theme): ComponentSet {
  const variants = ['idle', 'loading', 'ok', 'error'].map((state) => ({
    props: [state],
    design: statusHost(theme, state),
  }));
  return {
    key: 'status-overlay',
    name: 'StatusOverlay',
    properties: ['State'],
    variants,
    width: 720,
  };
}

// The HTML Feitio renders for each variant. The animations are stopped where they rest: loading as its
// first frame, the check and the X drawn whole (where their animation ends).

function svgMarkup(): string {
  const still = ' style="animation: none"';
  const drawn = ' style="animation: none; stroke-dashoffset: 0"';
  const group = (name: string, style: string) =>
    `<g class="${name}"${name === 'loading' ? still : ''}>${(strokes[name] ?? []).map((d) => `<path pathLength="1"${style} d="${d}" />`).join('')}</g>`;
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${group('loading', still)}${group('ok', drawn)}${group('error', drawn)}</svg>`;
}

function statusOverlayReference(
  setKey: string,
  [state = 'idle']: readonly string[],
): string | undefined {
  if (setKey !== 'status-overlay') return undefined;
  const attr = state === 'idle' ? '' : ` data-state="${state}"`;
  const box = `width: ${host.width}px; height: ${host.height}px; padding: var(--feitio-space-4); border: var(--feitio-border-width) solid var(--feitio-color-line); border-radius: var(--feitio-radius); background: var(--feitio-color-surface-top); font-family: var(--feitio-font-ui)`;
  const words = `<strong style="display: block; font-size: var(--feitio-font-size-body); line-height: 1.2">${content.title}</strong><p style="margin: var(--feitio-space-2) 0 0; font-size: var(--feitio-font-size-small); font-weight: var(--feitio-font-weight-medium); color: var(--feitio-color-text-soft)">${content.text}</p>`;
  return `<div class="feitio-status-host" data-ref${attr} style="${box}">${words}<div class="feitio-status" role="status">${svgMarkup()}<span class="label">${labels[state] ?? ''}</span></div></div>`;
}

export const statusOverlayComponent: ComponentDefinition = {
  name: 'StatusOverlay',
  sets: (kit: Kit) => [statusOverlaySet(kit.theme)],
  reference: statusOverlayReference,
};
