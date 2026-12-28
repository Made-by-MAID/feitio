import type { LibraryFile } from '../../catalog/data/library-files.ts';
import type { Measure } from '../../design/calculations/lay-out.ts';
import type { DesignNode, FrameNode, TextStyle } from '../../design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../feitio/calculations/build.ts';
import type { Theme } from '../../feitio/calculations/make-theme.ts';

/** Where a hero piece sits on the cover's colour field, from its corner. */
export type Hero = {
  readonly design: DesignNode;
  readonly at: { readonly x: number; readonly y: number };
};

/** The largest size, up to `max`, at which every line of the name fits `width`. */
function fitting(
  lines: readonly string[],
  style: TextStyle,
  width: number,
  max: number,
  measure: Measure,
): number {
  const at = (size: number) =>
    Math.max(...lines.map((l) => measure(l, { ...style, size, letterSpacing: -0.02 * size })));
  let size = max;
  while (size > 60 && at(size) > width) size -= 4;
  return size;
}

/**
 * A file's cover, 1920×1080 and the file's thumbnail: warm paper, the name in big ink on the left, and on
 * the right a sheet of the file's colour, hand-cut and lifted on its hard ink shadow, with real pieces of
 * the file laid on it, enlarged and cropped by its edge. Made to read at the size of a dashboard thumbnail.
 */
export function cover(
  theme: Theme,
  file: LibraryFile,
  heroes: readonly Hero[],
  measure: Measure,
): FrameNode {
  const lines = file.name
    .replace(/^Feitio · /, '')
    .split(' & ')
    .map((l, i, all) => (i < all.length - 1 ? `${l} &` : l));
  const base = { ...theme.text('h1', 'text'), lineHeight: 1, typography: undefined };
  const size = fitting(lines, base, 760, 190, measure);
  const name = { ...base, size, letterSpacing: -0.02 * size };
  const scale = (r: { value: number }) => px(r.value * 6);
  const words = frame(
    'words',
    'words',
    [
      frame(
        'brand',
        'brand',
        [
          frame('chip', 'chip', [], {
            h: 'fix',
            v: 'fix',
            width: 44,
            height: 44,
            fill: theme.color(file.colour),
            stroke: line(theme, theme.color('text')),
            radius: corners(theme),
          }),
          text('feitio', 'Feitio', {
            ...theme.text('h2', 'text'),
            size: 56,
            typography: undefined,
          }),
        ],
        { layout: flex('row', px(20), [px(0), px(0), px(0), px(0)], { align: 'center' }) },
      ),
      text('name', lines.join('\n'), name),
      text(
        'tagline',
        file.tagline,
        { ...theme.text('body', 'text-soft'), size: 38, lineHeight: 1.3, typography: undefined },
        { h: 'fix', width: 700 },
      ),
    ],
    { layout: flex('column', px(40), [px(0), px(0), px(0), px(0)]), at: { x: 110, y: 120 } },
  );
  const field = frame(
    'field',
    'colour',
    heroes.map((h) => ({ ...h.design, at: h.at }) as DesignNode),
    {
      h: 'fix',
      v: 'fix',
      width: 830,
      height: 920,
      at: { x: 990, y: 70 },
      fill: theme.color(file.colour),
      stroke: { ...line(theme, theme.color('text')), width: px(4) },
      radius: corners(theme)?.map(scale) as FrameNode['radius'],
      shadows: [{ value: { ...theme.shadow('lift').value, x: 26, y: 30 } }],
      clip: true,
    },
  );
  const foot = text(
    'foot',
    'A Penpot library of Feitio · its tokens live in Feitio · Foundations',
    { ...theme.text('ui-small-bold', 'text-soft'), size: 26, typography: undefined },
    {
      at: { x: 110, y: 966 },
    },
  );
  return frame('cover', `${file.name} — cover`, [words, foot, field], {
    h: 'fix',
    v: 'fix',
    width: 1920,
    height: 1080,
    fill: theme.color('surface'),
    clip: true,
    thumbnail: true,
  });
}
