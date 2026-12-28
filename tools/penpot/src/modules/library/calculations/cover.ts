import type { LibraryFile } from '../../catalog/data/library-files.ts';
import type { DesignNode, FrameNode } from '../../design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../feitio/calculations/build.ts';
import type { Theme } from '../../feitio/calculations/make-theme.ts';

/** Where a hero piece sits on the cover's colour field, from its corner. */
export type Hero = {
  readonly design: DesignNode;
  readonly at: { readonly x: number; readonly y: number };
};

/**
 * A file's cover, 1920×1080 and the file's thumbnail: warm paper with the name in big ink on the left,
 * the file's colour as a field of hand-cut paper on the right, and real pieces of the file laid on it,
 * enlarged and cropped by the edge. Made to read at the size of a dashboard thumbnail.
 */
export function cover(theme: Theme, file: LibraryFile, heroes: readonly Hero[]): FrameNode {
  const short = file.name.replace(/^Feitio · /, '');
  const big = {
    ...theme.text('h1', 'text'),
    size: short.length > 14 ? 132 : 168,
    lineHeight: 0.98,
    letterSpacing: -3,
    typography: undefined,
  };
  const words = frame(
    'words',
    'words',
    [
      text('brand', 'Feitio', {
        ...theme.text('h2', 'text-soft'),
        size: 56,
        typography: undefined,
      }),
      text('name', short.replace(' & ', ' &\n'), big),
      text(
        'tagline',
        file.tagline,
        { ...theme.text('body', 'text-soft'), size: 36, lineHeight: 1.3, typography: undefined },
        { h: 'fix', width: 680 },
      ),
    ],
    { layout: flex('column', px(28), [px(0), px(0), px(0), px(0)]), at: { x: 120, y: 150 } },
  );
  const field = frame(
    'field',
    'colour',
    heroes.map((h) => ({ ...h.design, at: h.at }) as DesignNode),
    {
      h: 'fix',
      v: 'fix',
      width: 1000,
      height: 1180,
      at: { x: 900, y: -50 },
      fill: theme.color(file.colour),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme)?.map((r) => px(r.value * 8)) as FrameNode['radius'],
      clip: true,
    },
  );
  const foot = text(
    'foot',
    'Penpot library · tokens from Feitio · Foundations',
    { ...theme.text('ui-small-bold', 'text-soft'), size: 26, typography: undefined },
    { at: { x: 120, y: 980 } },
  );
  return frame('cover', `${file.name} — cover`, [field, words, foot], {
    h: 'fix',
    v: 'fix',
    width: 1920,
    height: 1080,
    fill: theme.color('surface'),
    clip: true,
    thumbnail: true,
  });
}
