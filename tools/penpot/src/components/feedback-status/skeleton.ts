import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, px } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { mixPaint } from './mix-paint.ts';

/** How tall a bone is (a text line: 0.8 of its font size; a block: space.7 times), or a circle's size. */
function boneSize(theme: Theme, shape: string, size: string): number {
  if (shape === 'text') {
    const font = { small: 'font-size.small', medium: 'font-size.body', large: 'font-size.h3' }[
      size
    ];
    return theme.num(font as string).value * 0.8;
  }
  if (shape === 'block')
    return theme.num('space.7').value * ({ small: 1, medium: 2, large: 3 }[size] ?? 2);
  return theme.num({ small: 'space.5', medium: 'space.6', large: 'space.7' }[size] as string).value;
}

/**
 * One bone: ink at 9% on the paper (the wave of light that crosses it is not drawn: it rests outside the
 * bone between passes, and with less motion asked there is none).
 */
export function bone(theme: Theme, key: string, attrs: Partial<FrameNode>): FrameNode {
  return frame(key, 'bone', [], {
    v: 'fix',
    fill: mixPaint(theme.color('text'), 0.09, theme.color('surface')),
    radius: corners(theme),
    ...attrs,
  });
}

/** A circle's one bone, round. */
function circleBone(theme: Theme, size: number): FrameNode {
  const half = px(size / 2);
  return bone(theme, 'bone-0', {
    h: 'fix',
    width: size,
    height: size,
    radius: [half, half, half, half],
  });
}

/** The bones of a text (three lines, the last one at 62%) or of a block (one), as wide as the Skeleton. */
function wideBones(theme: Theme, shape: string, height: number, width: number): FrameNode[] {
  if (shape === 'block') return [bone(theme, 'bone-0', { h: 'fill', height })];
  return [
    bone(theme, 'bone-0', { h: 'fill', height }),
    bone(theme, 'bone-1', { h: 'fill', height }),
    bone(theme, 'bone-2', { h: 'fix', width: width * 0.62, height }),
  ];
}

/** A Skeleton 320 wide: lines of text (the last one shorter), a block, or a circle of its own size. */
function skeleton(theme: Theme, shape: string, size: string): FrameNode {
  const height = boneSize(theme, shape, size);
  const width = 320;
  const layout = flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)]);
  if (shape === 'circle')
    return frame('skeleton', 'Skeleton', [circleBone(theme, height)], { layout });
  return frame('skeleton', 'Skeleton', wideBones(theme, shape, height, width), {
    h: 'fix',
    width,
    layout,
  });
}

/** Skeleton: the shape of what is coming while it loads: lines of text, a block or a circle, small, medium or large. */
export function skeletonSet(theme: Theme): ComponentSet {
  const variants = ['text', 'block', 'circle'].flatMap((shape) =>
    ['small', 'medium', 'large'].map((size) => ({
      props: [shape, size],
      design: skeleton(theme, shape, size),
    })),
  );
  return {
    key: 'skeleton',
    name: 'Skeleton',
    properties: ['Shape', 'Size'],
    variants,
    width: 1080,
  };
}

/** A bone at rest, as with less motion asked: the light outside it. */
export const restingBone =
  '<span class="bone" aria-hidden="true" style="animation: none; background-position: -70% 0"></span>';

function skeletonReference(
  setKey: string,
  [shape = 'text', size = 'medium']: readonly string[],
): string | undefined {
  if (setKey !== 'skeleton') return undefined;
  const sized = size === 'medium' ? '' : ` data-size="${size}"`;
  // A circle keeps its size, but its grid would take the whole row: the sample is as wide as the circle.
  const circle = { small: 40, medium: 64, large: 96 }[size];
  const width = ` style="width: ${shape === 'circle' ? circle : 320}px"`;
  const bones = restingBone.repeat(shape === 'text' ? 3 : 1);
  return `<div class="feitio-skeleton" data-ref data-shape="${shape}"${sized} role="status"${width}><span class="feitio-visually-hidden">Loading…</span>${bones}</div>`;
}

export const skeletonComponent: ComponentDefinition = {
  name: 'Skeleton',
  sets: (kit: Kit) => [skeletonSet(kit.theme)],
  reference: skeletonReference,
};
