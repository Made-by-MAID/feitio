import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { buttonSet } from '../actions-inputs/button.ts';
import { hairline, inherited, lineRoom, restyled } from './parts.ts';
import { thumbnailBox } from './thumbnail.ts';

const width = 560;
type File = {
  readonly name: string;
  readonly type: string;
  readonly link: boolean;
  readonly meta: string;
  readonly state: 'done' | 'uploading' | 'error';
  readonly progress?: number;
};
const files: readonly File[] = [
  { name: 'linkedin.png', type: 'PNG', link: true, meta: '1080 × 1350 · 1.8 MB', state: 'done' },
  {
    name: 'report.pdf',
    type: 'PDF',
    link: false,
    meta: 'Uploading · 64% · 1.3 of 2.1 MB',
    state: 'uploading',
    progress: 64,
  },
  {
    name: 'notes.docx',
    type: 'DOCX',
    link: false,
    meta: 'Not sent: the connection dropped.',
    state: 'error',
  },
];
const actions = { done: 'Remove', uploading: 'Stop', error: 'Try again' } as const;

/** Feitio's small default Button with its own word, its line given its room in the row. */
function smallButton(theme: Theme, check: Icon, word: string): FrameNode {
  const button = buttonSet(theme, check).variants.find(
    (v) => v.props.join() === 'default,small,no,default',
  )?.design as FrameNode;
  return {
    ...button,
    children: button.children.map(
      (c): DesignNode => (c.kind === 'text' ? { ...c, text: word } : c),
    ),
    margin: lineRoom(theme.num('border.width').value),
  };
}

/** The small ProgressBar: a rail of space.1 × 1.5 in the line colour, the part done in ink, a column wide at most. */
function progress(theme: Theme, value: number): FrameNode {
  const rail = theme.num('measure.column').value;
  const height = theme.num('space.1').value * 1.5;
  return frame(
    'progress',
    'ProgressBar',
    [
      frame('fill', 'fill', [], {
        h: 'fix',
        v: 'fix',
        width: (rail * value) / 100,
        height,
        fill: theme.color('text'),
      }),
    ],
    {
      h: 'fix',
      v: 'fix',
      width: rail,
      height,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)]),
      fill: theme.color('line'),
      radius: corners(theme),
      clip: true,
    },
  );
}

function row(theme: Theme, check: Icon, file: File, index: number, readonly: boolean): FrameNode {
  const name = text(
    'name',
    file.name,
    file.link
      ? { ...inherited(theme, 'ui-body-bold', 'accent-strong'), underline: true }
      : inherited(theme, 'ui-body-bold', 'text'),
    { h: 'fill' },
  );
  const failed = file.state === 'error';
  const meta = text(
    'meta',
    file.meta,
    failed
      ? restyled(theme, 'caption', 'error', { weight: theme.num('font-weight.bold').value })
      : theme.text('caption', 'text-soft'),
    { h: 'fill' },
  );
  const about = frame(
    'file',
    'file',
    [name, ...(file.state === 'uploading' ? [progress(theme, file.progress ?? 0)] : []), meta],
    { h: 'fill', layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]) },
  );
  const size = theme.num('space.4').value * 2;
  const thumb = {
    ...thumbnailBox(theme, size, size, file.type),
    margin: lineRoom(theme.num('border.width').value),
  };
  const block = theme.num('space.2');
  const inline = theme.num('space.3');
  return frame(
    `file-${index}`,
    file.name,
    [thumb, about, ...(readonly ? [] : [smallButton(theme, check, actions[file.state])])],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.3'), [block, inline, block, inline], {
        align: 'center',
      }),
    },
  );
}

function attachmentList(theme: Theme, check: Icon, readonly: boolean): FrameNode {
  const rows = files.flatMap((file, i) => [
    ...(i > 0 ? [hairline(theme, `rule-${i}`)] : []),
    row(theme, check, file, i, readonly),
  ]);
  return frame('attachments', 'AttachmentList', rows, {
    h: 'fix',
    width: width - 2 * theme.num('border.width').value,
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
    fill: theme.color('surface-top'),
    stroke: line(theme, theme.color('line')),
    radius: corners(theme),
  });
}

/** AttachmentList: one row per file on the top paper, done (Remove), uploading (the bar and Stop) or failed (why, in wine, and Try again); or read-only. */
export function attachmentListSet(theme: Theme, check: Icon): ComponentSet {
  const variants = ['no', 'yes'].map((readonly) => ({
    props: [readonly],
    design: attachmentList(theme, check, readonly === 'yes'),
  }));
  return {
    key: 'attachment-list',
    name: 'AttachmentList',
    properties: ['Read-only'],
    variants,
    width: 1240,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function fileMarkup(file: File, readonly: boolean): string {
  const thumb = `<span class="feitio-thumbnail" data-size="small" aria-hidden="true"><span class="type">${file.type}</span></span>`;
  const name = file.link
    ? `<a class="feitio-link name" href="#">${file.name}</a>`
    : `<strong class="name">${file.name}</strong>`;
  const bar =
    file.state === 'uploading'
      ? `<div class="feitio-progress" role="progressbar" aria-label="Uploading ${file.name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${file.progress}" data-size="small"><span class="rail"><svg class="fill" aria-hidden="true" focusable="false"><rect height="100%" width="${file.progress}%" /></svg></span></div>`
      : '';
  const meta = `<span class="meta"${file.state === 'error' ? ' data-tone="error"' : ''}>${file.meta}</span>`;
  const button = readonly
    ? ''
    : `<button class="feitio-button" data-size="small" type="button">${actions[file.state]}</button>`;
  const state = file.state === 'done' ? '' : ` data-state="${file.state}"`;
  return `<li${state}>${thumb}<div class="file">${name}${bar}${meta}</div>${button}</li>`;
}

function attachmentListMarkup([readonly]: readonly string[]): string {
  const items = files.map((f) => fileMarkup(f, readonly === 'yes')).join('');
  return `<ul class="feitio-attachments" data-ref aria-label="Post attachments" style="width: ${width}px">${items}</ul>`;
}

function attachmentListSets(kit: Kit) {
  return [attachmentListSet(kit.theme, kit.icon('check'))];
}

function attachmentListReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'attachment-list' ? attachmentListMarkup(props) : undefined;
}

export const attachmentListComponent: ComponentDefinition = {
  name: 'AttachmentList',
  sets: attachmentListSets,
  reference: attachmentListReference,
};
