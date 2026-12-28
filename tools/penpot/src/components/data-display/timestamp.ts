import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

/** The words of each kind of moment, read against 27 December 2026 at noon (the docs' now). */
const moments = [
  { key: 'now', words: 'now', datetime: '2026-12-27T15:00:00.000Z' },
  { key: 'minutes', words: '3 minutes ago', datetime: '2026-12-27T14:57:00.000Z' },
  { key: 'today', words: 'today 09:12', datetime: '2026-12-27T12:12:00.000Z' },
  { key: 'yesterday', words: 'yesterday 21:14', datetime: '2026-12-27T00:14:00.000Z' },
  { key: 'date', words: 'Dec 17', datetime: '2026-12-17' },
  { key: 'other-year', words: 'Mar 4, 2025', datetime: '2025-03-04' },
] as const;

function timestamp(theme: Theme, words: string): FrameNode {
  return frame('timestamp', 'Timestamp', [text('words', words, theme.text('body', 'text'))], {
    layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]),
  });
}

/** Timestamp: a moment as a person reads it, on one line: relative up to a day, then the date, the year only when it is another. */
export function timestampSet(theme: Theme): ComponentSet {
  const variants = moments.map((m) => ({ props: [m.key], design: timestamp(theme, m.words) }));
  return { key: 'timestamp', name: 'Timestamp', properties: ['Moment'], variants, width: 640 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS. Inline, a time's box is
// its font's height; as a block it is the line's (1.6), which the Penpot text draws.

function timestampMarkup([key]: readonly string[]): string | undefined {
  const moment = moments.find((m) => m.key === key);
  return moment
    ? `<time class="feitio-timestamp" data-ref style="display: inline-block" datetime="${moment.datetime}">${moment.words}</time>`
    : undefined;
}

function timestampSets(kit: Kit) {
  return [timestampSet(kit.theme)];
}

function timestampReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'timestamp' ? timestampMarkup(props) : undefined;
}

export const timestampComponent: ComponentDefinition = {
  name: 'Timestamp',
  sets: timestampSets,
  reference: timestampReference,
};
