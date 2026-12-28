import type { DesignNode, FrameNode } from '../../design/data/node.ts';
import type { ComponentDoc } from '../../docs/data/component-doc.ts';
import { corners, flex, frame, line, px, text } from '../../feitio/calculations/build.ts';
import type { Theme } from '../../feitio/calculations/make-theme.ts';

/** A picture of a docs demo drawn by Feitio's CSS, uploaded to the file: its media and size. */
export type DemoImage = {
  readonly id: string;
  readonly width: number;
  readonly height: number;
  readonly mtype: string;
  /** Its size on the docs page, in CSS px (the picture itself is drawn at twice that). */
  readonly shown: { readonly width: number; readonly height: number };
};

/** Where each numbered part of an anatomy demo sits on its picture, in the picture's px. */
export type PartBox = {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
};

/** The pictures a component page can show: the anatomy (with its parts) and each do and don't. */
export type DocImages = {
  readonly anatomy?: DemoImage & { readonly parts: readonly PartBox[] };
  readonly pairs: readonly { readonly good?: DemoImage; readonly bad?: DemoImage }[];
};

const width = 560;
const zero = [px(0), px(0), px(0), px(0)] as [
  ReturnType<typeof px>,
  ReturnType<typeof px>,
  ReturnType<typeof px>,
  ReturnType<typeof px>,
];

function card(
  theme: Theme,
  key: string,
  title: string,
  body: DesignNode[],
  attrs: Partial<FrameNode> = {},
): FrameNode {
  const pad = theme.num('space.4');
  return frame(
    key,
    title,
    [text('title', title, theme.text('h3', 'text'), { h: 'fill' }), ...body],
    {
      h: 'fix',
      width,
      layout: flex('column', theme.num('space.3'), [pad, pad, pad, pad]),
      fill: theme.color('surface-top'),
      stroke: line(theme, theme.color('text')),
      radius: corners(theme),
      ...attrs,
    },
  );
}

function bullets(theme: Theme, lines: readonly string[]): DesignNode[] {
  return lines.map((words, i) =>
    text(`item-${i + 1}`, `— ${words}`, theme.text('body', 'text'), { h: 'fill' }),
  );
}

function image(key: string, picture: DemoImage, max: number): DesignNode {
  const scale = Math.min(1, max / picture.shown.width);
  const { id, width, height, mtype } = picture;
  return {
    kind: 'image',
    key,
    name: key,
    h: 'fix',
    v: 'fix',
    width: picture.shown.width * scale,
    height: picture.shown.height * scale,
    image: { id, width, height, mtype },
  };
}

function badge(theme: Theme, key: string, n: number, at?: { x: number; y: number }): FrameNode {
  return frame(key, String(n), [text('n', String(n), theme.text('ui-small-bold', 'on-accent'))], {
    h: 'fix',
    v: 'fix',
    width: 24,
    height: 24,
    layout: flex('row', px(0), zero, { align: 'center', justify: 'center' }),
    fill: theme.color('accent'),
    radius: [px(12), px(12), px(12), px(12)],
    ...(at ? { at } : {}),
  });
}

function anatomy(
  theme: Theme,
  doc: ComponentDoc,
  picture?: DocImages['anatomy'],
): FrameNode | undefined {
  if (!doc.anatomy) return undefined;
  const parts = doc.anatomy.parts.map((words, i) =>
    frame(
      `part-${i + 1}`,
      `part ${i + 1}`,
      [
        badge(theme, 'badge', i + 1),
        text('words', words, theme.text('body', 'text'), { h: 'fill' }),
      ],
      {
        h: 'fill',
        layout: flex('row', theme.num('space.2'), zero, { align: 'start' }),
      },
    ),
  );
  const shown: DesignNode[] = [];
  if (picture) {
    const scale = Math.min(1, (width - 48) / picture.shown.width);
    const pic = image('picture', picture, width - 48);
    const marks = picture.parts.map((box, i) =>
      badge(theme, `mark-${i + 1}`, i + 1, {
        x: Math.max(0, box.x * scale - 12),
        y: Math.max(0, box.y * scale - 12),
      }),
    );
    shown.push(
      frame('drawing', 'drawing', [{ ...pic, at: { x: 12, y: 12 } }, ...marks], {
        h: 'fix',
        v: 'fix',
        width: (pic.width ?? 0) + 24,
        height: (pic.height ?? 0) + 24,
      }),
    );
  }
  return card(theme, 'anatomy', 'Anatomy', [...shown, ...parts]);
}

function side(
  theme: Theme,
  key: string,
  good: boolean,
  why: string,
  picture?: DemoImage,
): FrameNode {
  const tone = good ? 'ok' : 'error';
  const pad = theme.num('space.3');
  return frame(
    key,
    good ? 'Do' : 'Don’t',
    [
      text('verdict', good ? 'Do' : 'Don’t', theme.text('h3', tone)),
      ...(picture ? [image('picture', picture, (width - 24) / 2 - 32)] : []),
      text('why', why, theme.text('body', 'text'), { h: 'fill' }),
    ],
    {
      h: 'fill',
      layout: flex('column', theme.num('space.2'), [pad, pad, pad, pad]),
      fill: theme.color(`${tone}-surface`),
      stroke: line(theme, theme.color(tone)),
      radius: corners(theme),
    },
  );
}

function pairs(
  theme: Theme,
  doc: ComponentDoc,
  pictures: DocImages['pairs'],
): FrameNode | undefined {
  const rows = doc.pairs.length
    ? doc.pairs.map(
        (pair, i) => [pair.good.why, pair.bad.why, pictures[i]?.good, pictures[i]?.bad] as const,
      )
    : doc.when
        .slice(0, 1)
        .flatMap((good) =>
          doc.whenNot.slice(0, 1).map((bad) => [good, bad, undefined, undefined] as const),
        );
  if (!rows.length) return undefined;
  const body = rows.map(([good, bad, gp, bp], i) =>
    frame(
      `pair-${i + 1}`,
      `pair ${i + 1}`,
      [side(theme, 'do', true, good, gp), side(theme, 'dont', false, bad, bp)],
      {
        h: 'fill',
        layout: flex('row', theme.num('space.3'), zero),
      },
    ),
  );
  return card(theme, 'do-dont', 'Do and don’t', body);
}

function attributes(theme: Theme, doc: ComponentDoc): FrameNode | undefined {
  if (!doc.attributes.length) return undefined;
  const rows = doc.attributes.map((a, i) =>
    frame(
      `row-${i + 1}`,
      a.name,
      [
        text('name', a.name, theme.text('ui-small-bold', 'text'), { h: 'fix', width: 160 }),
        text('values', a.values, theme.text('ui-small', 'text-soft'), { h: 'fix', width: 120 }),
        text('use', a.use, theme.text('ui-small', 'text'), { h: 'fill' }),
      ],
      { h: 'fill', layout: flex('row', theme.num('space.2'), zero) },
    ),
  );
  return card(theme, 'props', 'Props and options', rows);
}

/**
 * The design notes of a component page, as boards in Feitio's own look: when (and when not) to use it,
 * its anatomy with numbered parts, do and don't side by side, its states, behaviour and accessibility,
 * the words to write, and its props. Each board appears only when the docs say something for it.
 */
export function docBoards(
  theme: Theme,
  doc: ComponentDoc,
  images: DocImages = { pairs: [] },
): FrameNode[] {
  const list = (key: string, title: string, lines: readonly string[]) =>
    lines.length ? card(theme, key, title, bullets(theme, lines)) : undefined;
  return [
    list('when', 'When to use', doc.when),
    list('when-not', 'When not to use', doc.whenNot),
    anatomy(theme, doc, images.anatomy),
    pairs(theme, doc, images.pairs),
    list('states', 'States', doc.states),
    list('a11y', 'Behaviour and accessibility', doc.accessibility),
    list('writing', 'Writing', doc.writing),
    attributes(theme, doc),
  ].filter((b): b is FrameNode => b !== undefined);
}
