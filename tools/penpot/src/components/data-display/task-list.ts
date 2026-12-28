import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { tagSet } from '../feedback-status/tag.ts';
import { lineRoom, ruled } from './parts.ts';

const width = 560;
const tasks = [
  { name: 'Review the contract', detail: 'Due Nov 10', status: 'warn', word: 'Waiting' },
  { name: 'Replace the photos', detail: 'Ana · 2 days late', status: 'error', word: 'Late' },
  { name: 'Write the caption', detail: 'You', status: 'info', word: 'Open' },
  { name: 'Book the studio', detail: 'Done on Nov 3', status: 'ok', word: 'Done' },
] as const;

/** Feitio's medium Tag of a status, with the task's own word. */
function statusTag(
  theme: Theme,
  icons: ReadonlyMap<string, Icon>,
  status: string,
  word: string,
): FrameNode {
  const tag = tagSet(theme, icons).variants.find((v) => v.props.join() === `${status},medium,no`)
    ?.design as FrameNode;
  const children = tag.children.map(
    (child): DesignNode => (child.kind === 'text' ? { ...child, text: word } : child),
  );
  // Its line sits outside the board: in the row it takes its room, as the CSS border does.
  return { ...tag, children, margin: lineRoom(theme.num('border.width').value) };
}

function task(
  theme: Theme,
  icons: ReadonlyMap<string, Icon>,
  item: (typeof tasks)[number],
  index: number,
  detail: boolean,
): FrameNode {
  const name = frame(
    'name',
    'name',
    [
      text(
        'link',
        item.name,
        { ...theme.text('tag', 'accent-strong'), underline: true },
        { h: 'fill' },
      ),
      ...(detail
        ? [text('detail', item.detail, theme.text('tag-medium', 'text-soft'), { h: 'fill' })]
        : []),
    ],
    { h: 'fill', layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]) },
  );
  const inset = theme.num('space.3');
  return frame(
    `task-${index}`,
    item.name,
    [name, statusTag(theme, icons, item.status, item.word)],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.4'), [inset, px(0), inset, px(0)], { align: 'center' }),
    },
  );
}

function taskList(theme: Theme, icons: ReadonlyMap<string, Icon>, detail: boolean): FrameNode {
  return frame(
    'task-list',
    'TaskList',
    ruled(
      theme,
      tasks.map((item, i) => task(theme, icons, item, i, detail)),
    ),
    { h: 'fix', width, layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]) },
  );
}

/** TaskList: things to do, each a link with an optional detail and its status as a Tag on the right, between hairlines. */
export function taskListSet(theme: Theme, icons: ReadonlyMap<string, Icon>): ComponentSet {
  const variants = ['yes', 'no'].map((detail) => ({
    props: [detail],
    design: taskList(theme, icons, detail === 'yes'),
  }));
  return { key: 'task-list', name: 'TaskList', properties: ['Detail'], variants, width: 1240 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const tagIcons: Record<string, string> = {
  ok: 'check',
  warn: 'warn',
  error: 'close',
  info: 'info',
};

function taskListMarkup([detail]: readonly string[]): string {
  const items = tasks
    .map((t) => {
      const small = detail === 'yes' ? `<small>${t.detail}</small>` : '';
      const status = t.status === 'info' ? '' : ` data-status="${t.status}"`;
      return `<li><span class="name"><a class="feitio-link" href="#">${t.name}</a>${small}</span><span class="feitio-tag"${status}>${iconMarkup(tagIcons[t.status] as string)}${t.word}</span></li>`;
    })
    .join('');
  return `<ul class="feitio-task-list" data-ref style="width: ${width}px">${items}</ul>`;
}

function taskListSets(kit: Kit) {
  return [taskListSet(kit.theme, new Map(kit.icons.map((i) => [i.name, i])))];
}

function taskListReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'task-list' ? taskListMarkup(props) : undefined;
}

export const taskListComponent: ComponentDefinition = {
  name: 'TaskList',
  sets: taskListSets,
  reference: taskListReference,
};
