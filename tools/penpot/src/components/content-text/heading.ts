import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

const titles: Record<string, string> = {
  '1': 'Backups',
  '2': 'Weekly backup',
  '3': 'Where the copies go',
  '4': 'Older copies',
};

/** The typography of each level, as the base CSS styles h1 to h4 (h4 looks like h3). */
const typographies: Record<string, string> = { '1': 'h1', '2': 'h2', '3': 'h3', '4': 'h3' };

function heading(theme: Theme, level: string): FrameNode {
  return frame(
    'heading',
    'Heading',
    [text('title', titles[level] ?? '', theme.text(typographies[level] ?? 'h3', 'text'))],
    { layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

/** Heading: the title of a page (level 1) or of its parts (2 to 4), in the heavy sans; no class, the level sets the size. */
export function headingSet(theme: Theme): ComponentSet {
  const variants = ['1', '2', '3', '4'].map((level) => ({
    props: [level],
    design: heading(theme, level),
  }));
  return { key: 'heading', name: 'Heading', properties: ['Level'], variants, width: 900 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function headingMarkup([level = '2']: readonly string[]): string {
  return `<h${level} data-ref style="display: inline-block">${titles[level] ?? ''}</h${level}>`;
}

function headingSets(kit: Kit) {
  return [headingSet(kit.theme)];
}

function headingReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'heading' ? headingMarkup(props) : undefined;
}

export const headingComponent: ComponentDefinition = {
  name: 'Heading',
  sets: headingSets,
  reference: headingReference,
};
