import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { restyled, ruled } from './parts.ts';

const width = 560;
/** "Change" at 16px, as the browser measures it: the grid's auto column (empty without the link). */
const changeWidth = 49;
const rows = [
  ['When', 'Every Tuesday, 9 am'],
  ['Time zone', 'São Paulo (UTC−3)'],
  ['Language', 'Portuguese'],
  ['Reminder', 'Not set'],
] as const;

/** The key column of `minmax(8rem, 1fr) minmax(0, 2fr) auto`: a third of what the gaps and the change leave. */
export function keyWidth(total: number, gap: number, change: number): number {
  return Math.max(128, (total - 2 * gap - change) / 3);
}

function row(theme: Theme, key: string, value: string, index: number, change: boolean): FrameNode {
  const gap = theme.num('space.4');
  const inset = theme.num('space.3');
  const keyStyle = theme.text('tag', 'text');
  const valueStyle = restyled(theme, 'caption', 'text', { lineHeight: 1.4 });
  // The row aligns on the baseline: the key's shorter line sits lower by half the difference.
  const drop = (valueStyle.size * valueStyle.lineHeight - keyStyle.size * keyStyle.lineHeight) / 2;
  const dt = text('key', key, keyStyle, {
    h: 'fix',
    width: keyWidth(width, gap.value, change ? changeWidth : 0),
    margin: [drop, 0, 0, 0],
  });
  const dd = text('value', value, valueStyle, { h: 'fill' });
  const link = text('change', 'Change', {
    ...restyled(theme, 'caption', 'accent-strong', { lineHeight: 1.4 }),
    underline: true,
  });
  return frame(`row-${index}`, key, [dt, dd, ...(change ? [link] : [])], {
    h: 'fill',
    layout: flex('row', gap, [inset, px(0), inset, px(0)]),
  });
}

function summaryList(theme: Theme, change: boolean): FrameNode {
  return frame(
    'summary-list',
    'SummaryList',
    ruled(
      theme,
      rows.map(([key, value], i) => row(theme, key, value, i, change)),
    ),
    { h: 'fix', width, layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

/** SummaryList: one thing's details, key and value between hairlines, each row with a "Change" link or none. */
export function summaryListSet(theme: Theme): ComponentSet {
  const variants = ['yes', 'no'].map((change) => ({
    props: [change],
    design: summaryList(theme, change === 'yes'),
  }));
  return {
    key: 'summary-list',
    name: 'SummaryList',
    properties: ['Change'],
    variants,
    width: 1240,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function summaryListMarkup([change]: readonly string[]): string {
  const items = rows
    .map(([key, value]) => {
      const link =
        change === 'yes'
          ? `<dd class="change"><a class="feitio-link" href="#">Change<span class="feitio-visually-hidden"> ${key}</span></a></dd>`
          : '';
      return `<div><dt>${key}</dt><dd>${value}</dd>${link}</div>`;
    })
    .join('');
  return `<dl class="feitio-summary-list" data-ref style="width: ${width}px">${items}</dl>`;
}

function summaryListSets(kit: Kit) {
  return [summaryListSet(kit.theme)];
}

function summaryListReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'summary-list' ? summaryListMarkup(props) : undefined;
}

export const summaryListComponent: ComponentDefinition = {
  name: 'SummaryList',
  sets: summaryListSets,
  reference: summaryListReference,
};
