import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle, liftStyle } from '../../modules/render/calculations/markup.ts';
import { focusRing, restyled } from './parts.ts';

/** The box of each size: small a square of space.5, medium and large the 4:5 of a post. */
function box(theme: Theme, size: string): { w: number; h: number } {
  const unit = theme.num('space.5').value;
  if (size === 'small') return { w: unit, h: unit };
  if (size === 'large') return { w: unit * 4, h: unit * 5 };
  return { w: unit * 2, h: unit * 2.5 };
}

function thumbnail(theme: Theme, size: string, state: string): FrameNode {
  const { w, h } = box(theme, size);
  return thumbnailBox(theme, w, h, 'PDF', state);
}

/** A thumbnail with no picture at a given size (line included): the file's type on raised paper. */
export function thumbnailBox(
  theme: Theme,
  w: number,
  h: number,
  label: string,
  state = 'default',
): FrameNode {
  const border = theme.num('border.width').value;
  const hover = state === 'hover';
  const type = text(
    'type',
    label,
    restyled(theme, 'ui-small-bold', 'text-soft', {
      weight: theme.num('font-weight.heavy').value,
      lineHeight: 1.6,
    }),
  );
  return frame('thumbnail', 'Thumbnail', [type], {
    h: 'fix',
    v: 'fix',
    width: w - 2 * border,
    height: h - 2 * border,
    layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
      align: 'center',
      justify: 'center',
    }),
    fill: theme.color('surface-raised'),
    stroke: line(theme, theme.color(hover ? 'text' : 'line')),
    radius: corners(theme),
    clip: true,
    ...(hover ? { shadows: [theme.shadow('lift')] } : {}),
    ...(state === 'focus' ? focusRing(theme) : {}),
  });
}

/** Thumbnail: a file with no picture shows its type on raised paper; small, medium, large; a link at rest, hovered (lifted), focused. */
export function thumbnailSet(theme: Theme): ComponentSet {
  const variants = ['small', 'medium', 'large'].flatMap((size) =>
    ['default', 'hover', 'focus'].map((state) => ({
      props: [size, state],
      design: thumbnail(theme, size, state),
    })),
  );
  return {
    key: 'thumbnail',
    name: 'Thumbnail',
    properties: ['Size', 'State'],
    variants,
    width: 900,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function thumbnailMarkup([size, state]: readonly string[]): string {
  const style =
    state === 'hover'
      ? ` style="border-color: var(--feitio-color-text); ${liftStyle}"`
      : state === 'focus'
        ? ` style="${focusStyle}"`
        : '';
  const sized = size === 'medium' ? '' : ` data-size="${size}"`;
  return `<a href="#" class="feitio-thumbnail" data-ref${sized}${style}><span class="type" aria-hidden="true">PDF</span><span class="feitio-visually-hidden">report.pdf</span></a>`;
}

function thumbnailSets(kit: Kit) {
  return [thumbnailSet(kit.theme)];
}

function thumbnailReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'thumbnail' ? thumbnailMarkup(props) : undefined;
}

export const thumbnailComponent: ComponentDefinition = {
  name: 'Thumbnail',
  sets: thumbnailSets,
  reference: thumbnailReference,
};
