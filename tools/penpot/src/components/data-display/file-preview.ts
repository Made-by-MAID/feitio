import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { inherited, lineRoom } from './parts.ts';

const width = 480;
/** The picture drawn: a post's art in 4:5. Penpot shows where it goes; a designer drops the real one in. */
const picture = { w: 216, h: 270 };
/** A transparent pixel: the reference's img keeps the picture's box, ground and line. */
const pixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

/** The picture or the PDF's box: raised paper in a soft line, at most space.7 × 5 tall. */
function sheet(theme: Theme, w: number, h: number, image: Icon | undefined): FrameNode {
  const border = theme.num('border.width').value;
  return frame(
    image ? 'image' : 'pdf',
    image ? 'picture' : 'pdf',
    image ? [iconDesign(image, 48, theme.color('text-soft'), { instance: true })] : [],
    {
      h: 'fix',
      v: 'fix',
      width: w - 2 * border,
      height: h - 2 * border,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: 'center',
      }),
      fill: theme.color('surface-raised'),
      stroke: line(theme, theme.color('line')),
      radius: corners(theme),
      margin: lineRoom(border),
    },
  );
}

function figure(theme: Theme, image: Icon | undefined): FrameNode {
  const tall = theme.num('space.7').value * 5;
  const caption = image ? 'linkedin.png · The post’s art' : 'report.pdf · December report';
  return frame(
    'file-preview',
    'FilePreview',
    [
      image ? sheet(theme, picture.w, picture.h, image) : sheet(theme, width, tall, undefined),
      text('caption', caption, theme.text('caption', 'text-soft')),
    ],
    {
      h: 'fix',
      width,
      layout: flex('column', theme.num('space.2'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** Anything else: dashed, the words that it cannot be shown and the download with its size. */
function other(theme: Theme): FrameNode {
  const border = theme.num('border.width').value;
  const block = theme.num('space.5');
  const inline = theme.num('space.3');
  return frame(
    'file-preview',
    'FilePreview',
    [
      text('words', 'notes.docx cannot be shown here', inherited(theme, 'ui-body-bold', 'text')),
      text('download', 'Download notes.docx (32 KB)', {
        ...inherited(theme, 'ui-body', 'accent-strong'),
        underline: true,
      }),
    ],
    {
      h: 'fix',
      width: width - 2 * border,
      minH: theme.num('space.7').value * 2.5 - 2 * border,
      layout: flex('column', theme.num('space.2'), [block, inline, block, inline], {
        align: 'center',
        justify: 'center',
      }),
      stroke: line(theme, theme.color('line'), 'dashed'),
      radius: corners(theme),
    },
  );
}

/** FilePreview: the file in the page: a picture whole, a PDF in the browser's reader, or the words and the download. */
export function filePreviewSet(theme: Theme, image: Icon): ComponentSet {
  const designs: Record<string, FrameNode> = {
    image: figure(theme, image),
    pdf: figure(theme, undefined),
    other: other(theme),
  };
  const variants = Object.entries(designs).map(([kind, design]) => ({ props: [kind], design }));
  return { key: 'file-preview', name: 'FilePreview', properties: ['Kind'], variants, width: 1600 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function filePreviewMarkup([kind]: readonly string[]): string {
  if (kind === 'other') {
    return `<div class="feitio-file-preview" data-ref data-kind="other" style="width: ${width}px"><strong>notes.docx cannot be shown here</strong><a class="feitio-link" href="#" download="notes.docx">Download notes.docx (32 KB)</a></div>`;
  }
  const body =
    kind === 'image'
      ? `<img src="${pixel}" alt="The post’s art" width="${picture.w - 2}" height="${picture.h - 2}" style="inline-size: ${picture.w}px; block-size: ${picture.h}px">`
      : '<iframe title="report.pdf" srcdoc=""></iframe>';
  const caption =
    kind === 'image' ? 'linkedin.png · The post’s art' : 'report.pdf · December report';
  return `<figure class="feitio-file-preview" data-ref data-kind="${kind}" style="width: ${width}px">${body}<figcaption>${caption}</figcaption></figure>`;
}

function filePreviewSets(kit: Kit) {
  return [filePreviewSet(kit.theme, kit.icon('image'))];
}

function filePreviewReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'file-preview' ? filePreviewMarkup(props) : undefined;
}

export const filePreviewComponent: ComponentDefinition = {
  name: 'FilePreview',
  sets: filePreviewSets,
  reference: filePreviewReference,
};
