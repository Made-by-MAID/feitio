import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { choice, type Mark } from './choice-box.ts';

type Group = {
  key: string;
  words: string;
  items: readonly { words: string; on: boolean }[];
  open: boolean;
};

/** Three groups: one partly on and open, one all off and closed, one all on and closed. */
const groups: readonly Group[] = [
  {
    key: 'posts',
    words: 'Posts',
    open: true,
    items: [
      { words: 'Drafts', on: true },
      { words: 'Scheduled', on: true },
      { words: 'Published', on: false },
    ],
  },
  {
    key: 'notes',
    words: 'Notes',
    open: false,
    items: [
      { words: 'Ideas', on: false },
      { words: 'Links', on: false },
    ],
  },
  {
    key: 'tasks',
    words: 'Tasks',
    open: false,
    items: [
      { words: 'Open', on: true },
      { words: 'Done', on: true },
    ],
  },
];

const states = ['default', 'toggle-hover', 'focus', 'disabled'] as const;

/** A group's mark: on when all its items are, mixed when some are. */
export function markOf(group: Group): Mark {
  const on = group.items.filter((i) => i.on).length;
  if (on === 0) return 'off';
  return on === group.items.length ? 'on' : 'mixed';
}

/** The button that opens and closes a group: 32 by 32, the chevron at 1.1em pointing down while open; raised paper when hovered. */
function toggle(
  theme: Theme,
  icons: { right: Icon; down: Icon },
  open: boolean,
  hovered: boolean,
): FrameNode {
  const size = theme.num('control.min-size-small').value;
  return frame(
    'toggle',
    'toggle',
    [iconDesign(open ? icons.down : icons.right, 22, theme.color('text'), { instance: true })],
    {
      h: 'fix',
      v: 'fix',
      width: size,
      height: size,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: 'center',
      }),
      radius: corners(theme),
      ...(hovered ? { fill: theme.color('surface-raised') } : {}),
    },
  );
}

function group(
  theme: Theme,
  icons: { right: Icon; down: Icon },
  g: Group,
  index: number,
  state: string,
): FrameNode {
  const disabled = state === 'disabled';
  const on = g.items.filter((i) => i.on).length;
  const head = frame(
    'head',
    'head',
    [
      choice(theme, g.words, markOf(g), {
        disabled,
        focus: state === 'focus' && index === 0,
        style: theme.text('ui-body-bold', disabled ? 'text-soft' : 'text'),
      }),
      text('count', `${on} of ${g.items.length}`, theme.text('ui-small', 'text-soft')),
      toggle(theme, icons, g.open, state === 'toggle-hover' && index === 0),
    ],
    {
      layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    },
  );
  const items: DesignNode[] = g.open
    ? [
        frame(
          'items',
          'items',
          g.items.map((item, i) =>
            choice(theme, item.words, item.on ? 'on' : 'off', { disabled }, `item${i + 1}`),
          ),
          {
            layout: flex('column', theme.num('space.1'), [
              px(0),
              px(0),
              px(0),
              px(18.4 + theme.num('space.2').value),
            ]),
          },
        ),
      ]
    : [];
  return frame(g.key, g.words, [head, ...items], {
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
  });
}

function checkboxTree(theme: Theme, icons: { right: Icon; down: Icon }, state: string): FrameNode {
  return frame(
    'tree',
    'CheckboxTree',
    groups.map((g, i) => group(theme, icons, g, i, state)),
    { layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]) },
  );
}

/** CheckboxTree: groups over their items with their counts (partly on: the dash); a toggle hovered, a group's box focused, disabled. */
export function checkboxTreeSet(theme: Theme, icons: { right: Icon; down: Icon }): ComponentSet {
  const variants = states.map((state) => ({
    props: [state],
    design: checkboxTree(theme, icons, state),
  }));
  return {
    key: 'checkbox-tree',
    name: 'CheckboxTree',
    properties: ['State'],
    variants,
    width: 1000,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS. Chrome draws a
// mixed box only when a script sets `indeterminate`: the page here shows it unchecked.

function groupMarkup(g: Group, index: number, state: string): string {
  const mark = markOf(g);
  const focus = state === 'focus' && index === 0 ? ` style="${focusStyle}"` : '';
  const hover =
    state === 'toggle-hover' && index === 0
      ? ' style="background: var(--feitio-color-surface-raised)"'
      : '';
  const on = g.items.filter((i) => i.on).length;
  const items = g.items
    .map(
      (i) =>
        `<label class="feitio-choice"><input type="checkbox"${i.on ? ' checked' : ''}>${i.words}</label>`,
    )
    .join('');
  return `<div class="group"><div class="head"><label class="feitio-choice"><input type="checkbox"${mark === 'on' ? ' checked' : ''}${mark === 'mixed' ? ' data-mixed' : ''}${focus}><strong>${g.words}</strong></label><span class="count">${on} of ${g.items.length}</span><button type="button" class="toggle" aria-expanded="${g.open}"${hover}>${iconMarkup('chevron-right')}</button></div><div class="items"${g.open ? '' : ' hidden'}>${items}</div></div>`;
}

function checkboxTreeMarkup([state = 'default']: readonly string[]): string {
  return `<fieldset class="feitio-tree" data-ref style="width: fit-content"${state === 'disabled' ? ' disabled' : ''}>${groups.map((g, i) => groupMarkup(g, i, state)).join('')}</fieldset>`;
}

function checkboxTreeSets(kit: Kit) {
  return [
    checkboxTreeSet(kit.theme, {
      right: kit.icon('chevron-right'),
      down: kit.icon('chevron-down'),
    }),
  ];
}

function checkboxTreeReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'checkbox-tree' ? checkboxTreeMarkup(props) : undefined;
}

export const checkboxTreeComponent: ComponentDefinition = {
  name: 'CheckboxTree',
  sets: checkboxTreeSets,
  reference: checkboxTreeReference,
};
