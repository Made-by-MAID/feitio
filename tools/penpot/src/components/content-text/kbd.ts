import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

/** The keys drawn, by the name of the variant (a slash cannot be a variant's value). */
const keys: Record<string, string> = { slash: '/', esc: 'Esc', enter: 'Enter' };

/**
 * A key in body text (20px): bold sans at 0.85em, normal line height, at least 1.6em wide, on top paper
 * with a soft line whose bottom edge is twice as thick.
 */
function kbd(theme: Theme, key: string): FrameNode {
  const em = theme.num('font-size.body').value;
  const border = theme.num('border.width').value;
  const style = { ...theme.text('ui-small-bold', 'text'), size: em * 0.85, typography: undefined };
  const block = theme.num('inset.word-block');
  const inline = theme.num('inset.word');
  // The thicker bottom edge: one more border width of the line, inside the board, at its foot.
  const edge = frame('edge', 'bottom edge', [], {
    h: 'fill',
    v: 'fix',
    height: border,
    pinBottom: true,
    fill: theme.color('text-soft'),
  });
  return frame('kbd', 'Kbd', [text('key', key, style), edge], {
    layout: flex('row', { value: 0 }, [block, inline, { value: block.value + border }, inline], {
      align: 'center',
      justify: 'center',
    }),
    // Penpot keeps a least width only on a board that does not hug: a single character, narrower than
    // 1.6em, is fixed at it.
    ...(key.length === 1 ? { h: 'fix' as const, width: em * 1.6 - 2 * border } : {}),
    minW: em * 1.6 - 2 * border,
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('text-soft')),
    radius: corners(theme),
    clip: true,
  });
}

/** Kbd: a key as on the keyboard, one per Kbd; a single character, a short word, a longer one. */
export function kbdSet(theme: Theme): ComponentSet {
  const variants = Object.entries(keys).map(([name, key]) => ({
    props: [name],
    design: kbd(theme, key),
  }));
  return { key: 'kbd', name: 'Kbd', properties: ['Key'], variants, width: 560 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function kbdMarkup([name = '']: readonly string[]): string {
  return `<kbd class="feitio-kbd" data-ref>${keys[name] ?? ''}</kbd>`;
}

function kbdSets(kit: Kit) {
  return [kbdSet(kit.theme)];
}

function kbdReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'kbd' ? kbdMarkup(props) : undefined;
}

export const kbdComponent: ComponentDefinition = {
  name: 'Kbd',
  sets: kbdSets,
  reference: kbdReference,
};
