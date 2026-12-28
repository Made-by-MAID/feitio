import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { drawnPath } from './drawn-path.ts';

/** Feitio's illustrations (packages/core/illustrations), 120 by 100: each line, and whether it is the orange touch. */
const drawings: Record<string, readonly (readonly [string, boolean])[]> = {
  basket: [
    ['M14 40c30-2.6 62 1.4 92-1.8', false],
    ['M18 41.5c3 16 6.2 32 10.4 46.6', false],
    ['M25.6 88.6c22.4-1.8 43.6.6 66.2-1.6', false],
    ['M101.6 41.6c-2.8 15.4-6 30.8-10.4 46.4', false],
    [
      'M32 52c1.8 10 3.2 20 4.6 29.4M50 52.6c.4 9.8.2 19.6.6 29.2M68.4 52c-.6 9.8-1.2 19.6-1.8 29.6M86 51.6c-1.6 9.6-3 19.4-4.8 29.2',
      false,
    ],
    ['M36 39c2.4-14 13-24.4 24.6-24.6C72.8 14.2 83.4 25 85 38.6', false],
    [
      'M60.6 6.4c-.2 2.4.2 4.8-.1 7.2M44 11.2c1.4 1.8 2.6 3.6 4 5.6M77.2 11c-1.4 1.8-2.6 3.8-4 5.8',
      true,
    ],
  ],
  torn: [
    ['M22 82c24-1.6 50 .8 76-1.2', false],
    ['M40 81c-1-14 0-30-1.4-45.4', false],
    ['M36.6 36.4c14.8-1.6 29.4.6 45-.9', false],
    ['M80.2 34.4c.9 14.6-.2 30.6.7 46.8', false],
    ['M46 46c9.6-.6 19.6.4 29-.2M46 56c9.4-.4 19 .2 28.4-.4', false],
    ['M86 20c4.8 5.6 9.6 11 14.4 16.8M100 19c-5 6-9.4 11.4-14.6 17.6', true],
    ['M30 28c-3 2.2-5.8 4.6-8.6 7.2M26 18c-1.2 2.6-2 5.4-3 8', false],
  ],
};

const copy: Record<string, readonly [string, string, string | undefined]> = {
  basket: ['No posts yet', 'Write the first one and it shows up here.', 'New post'],
  torn: ['The list did not load', 'The board did not answer. Try again in a moment.', 'Try again'],
  none: ['No results for “kanban”', 'Try another word or clear the filters.', undefined],
};

/** The drawing, 7.5rem wide: ink lines and the orange touch, at its viewBox's size. */
function illustration(theme: Theme, name: string): FrameNode {
  const lines = drawings[name] ?? [];
  return frame(
    'illustration',
    name,
    lines.map(([d, hot], i) =>
      drawnPath(`line-${i}`, d, theme.color(hot ? 'accent' : 'text'), 2.4),
    ),
    { h: 'fix', v: 'fix', width: 120, height: 100 },
  );
}

/** The next step in the slot: a default Button. */
function action(theme: Theme, words: string): FrameNode {
  const block = theme.num('control.padding-block');
  const inline = theme.num('control.padding-inline');
  const border = theme.num('border.width').value;
  return frame('action', 'Button', [text('label', words, theme.text('ui-small-bold', 'text'))], {
    layout: flex('row', theme.num('space.2'), [block, inline, block, inline], {
      align: 'center',
      justify: 'center',
    }),
    minH: theme.num('control.min-size').value - 2 * border,
    // Its line sits outside the board: the margin keeps the room the CSS box takes, line included.
    margin: [border, border, border, border],
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('text')),
    radius: corners(theme),
  });
}

function emptyState(theme: Theme, art: string, size: string): FrameNode {
  const compact = size === 'compact';
  const [title, sentence, next] = copy[art] ?? ['', '', undefined];
  const children: DesignNode[] = [
    ...(art === 'none' ? [] : [illustration(theme, art)]),
    text('title', title, { ...theme.text('h3', 'text'), lineHeight: 1.2, typography: undefined }),
    text('text', sentence, theme.text('caption', 'text-soft')),
    ...(next ? [action(theme, next)] : []),
  ];
  const block = theme.num(compact ? 'space.4' : 'space.6');
  const inline = theme.num('space.4');
  return frame('empty', 'EmptyState', children, {
    h: 'fix',
    // 480 in the reference, line included.
    width: 478,
    layout: flex(
      'column',
      theme.num(compact ? 'space.2' : 'space.3'),
      [block, inline, block, inline],
      {
        align: 'center',
      },
    ),
    stroke: line(theme, theme.color('line')),
    radius: corners(theme),
  });
}

/** EmptyState: instead of an empty list, the drawing (nothing yet, or torn paper for an error) or none, why it is empty and the next step; full or compact (a search with no results). */
export function emptyStateSet(theme: Theme): ComponentSet {
  const variants = ['basket', 'torn', 'none'].flatMap((art) =>
    ['default', 'compact'].map((size) => ({
      props: [art, size],
      design: emptyState(theme, art, size),
    })),
  );
  return {
    key: 'empty-state',
    name: 'EmptyState',
    properties: ['Illustration', 'Size'],
    variants,
    width: 1080,
  };
}

// The HTML Feitio renders for each variant: the illustration's own SVG, as EmptyState inlines it.

function svgMarkup(name: string): string {
  const paths = (drawings[name] ?? [])
    .map(([d, hot]) => `<path${hot ? ' class="feitio-hot"' : ''} d="${d}"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 120 100" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

function emptyStateReference(
  setKey: string,
  [art = 'basket', size]: readonly string[],
): string | undefined {
  if (setKey !== 'empty-state') return undefined;
  const [title, sentence, next] = copy[art] ?? ['', '', undefined];
  const sized = size === 'compact' ? ' data-size="compact"' : '';
  const button = next ? `<button class="feitio-button">${next}</button>` : '';
  return `<div class="feitio-empty" data-ref${sized} style="width: 480px">${art === 'none' ? '' : svgMarkup(art)}<h3>${title}</h3><p>${sentence}</p>${button}</div>`;
}

export const emptyStateComponent: ComponentDefinition = {
  name: 'EmptyState',
  sets: (kit: Kit) => [emptyStateSet(kit.theme)],
  reference: emptyStateReference,
};
