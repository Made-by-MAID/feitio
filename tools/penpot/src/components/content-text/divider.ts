import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { frame } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

/** How long a horizontal divider is drawn here (it takes its box's width), and a vertical one's least height (1em of body text). */
const length = 320;

/** The hairline: a board as thick as the border width, in the line colour or in ink. */
function divider(theme: Theme, orientation: string, tone: string): FrameNode {
  const thickness = theme.num('border.width').value;
  const vertical = orientation === 'vertical';
  return frame('divider', 'Divider', [], {
    h: 'fix',
    v: 'fix',
    width: vertical ? thickness : length,
    height: vertical ? theme.num('font-size.body').value : thickness,
    fill: theme.color(tone === 'ink' ? 'text' : 'line'),
  });
}

/** Divider: the hairline between two parts that touch; the ink one for a strong boundary; horizontal, or vertical between pieces side by side. */
export function dividerSet(theme: Theme): ComponentSet {
  const variants = ['horizontal', 'vertical'].flatMap((orientation) =>
    ['line', 'ink'].map((tone) => ({
      props: [orientation, tone],
      design: divider(theme, orientation, tone),
    })),
  );
  return {
    key: 'divider',
    name: 'Divider',
    properties: ['Orientation', 'Tone'],
    variants,
    width: 860,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function dividerMarkup([orientation, tone]: readonly string[]): string {
  const attrs = `${tone === 'ink' ? ' data-tone="ink"' : ''}${orientation === 'vertical' ? ' aria-orientation="vertical"' : ` style="width: ${length}px"`}`;
  return `<hr class="feitio-divider" data-ref${attrs}>`;
}

function dividerSets(kit: Kit) {
  return [dividerSet(kit.theme)];
}

function dividerReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'divider' ? dividerMarkup(props) : undefined;
}

export const dividerComponent: ComponentDefinition = {
  name: 'Divider',
  sets: dividerSets,
  reference: dividerReference,
};
