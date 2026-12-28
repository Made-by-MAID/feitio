import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { focusStyle, iconMarkup } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './focus-ring.ts';

const statuses = { info: 'info', ok: 'check', warn: 'warn', error: 'close' } as const;
const words: Record<string, string> = {
  info: 'Draft',
  ok: 'Published',
  warn: 'Pending',
  error: 'Failed',
  plain: 'New',
};
const kinds = [
  'info',
  'ok',
  'warn',
  'error',
  'plain',
  'dot-1',
  'dot-2',
  'dot-3',
  'dot-4',
  'dot-5',
  'dot-6',
];

function tag(
  theme: Theme,
  icons: ReadonlyMap<string, Icon>,
  kind: string,
  size: string,
  link: boolean,
  state = 'default',
): FrameNode {
  const small = size === 'small';
  const status = kind in statuses && kind !== 'info' ? kind : undefined;
  const plain = kind === 'plain';
  const dot = kind.startsWith('dot-') ? kind.slice(4) : undefined;
  const ink = status ?? 'text';
  const weight = (plain || small) && dot === undefined ? 'tag-medium' : 'tag';
  const style = { ...theme.text(weight, ink), underline: link };
  const lead: DesignNode[] = [];
  if (dot !== undefined) {
    lead.push({
      kind: 'ellipse',
      key: 'dot',
      name: 'dot',
      h: 'fix',
      v: 'fix',
      width: 8,
      height: 8,
      fill: theme.color(`group-${dot}`),
    });
  } else if (!plain && !small) {
    const icon = icons.get(statuses[kind as keyof typeof statuses]) as Icon;
    lead.push(iconDesign(icon, 16.8, theme.color(ink), { instance: true }));
  }
  // The block padding is half of space.1 in the CSS (no token of its own), or inset.word-block when small.
  const block = small ? theme.num('inset.word-block') : px(theme.num('space.1').value / 2);
  const inline = theme.num('inset.word');
  return frame(
    'tag',
    'Tag',
    [...lead, text('label', dot !== undefined ? 'Folder' : (words[kind] ?? kind), style)],
    {
      layout: flex('row', theme.num('space.1'), [block, inline, block, inline], {
        align: 'center',
      }),
      fill: theme.color(plain ? 'surface-raised' : status ? `${status}-surface` : 'surface-top'),
      // A plain tag's border is transparent in the CSS: its ground shows through it. A link under the
      // pointer turns its line to ink, whatever its kind.
      stroke: line(
        theme,
        theme.color(
          state === 'hover' ? 'text' : plain ? 'surface-raised' : (status ?? 'text-soft'),
        ),
      ),
      radius: corners(theme),
      ...(state === 'focus' ? focusRing(theme, true) : {}),
    },
  );
}

/** A tag at rest; a link also under the pointer (its line in ink) and with the focus ring. */
const linkStates = [
  ['no', 'default'],
  ['yes', 'default'],
  ['yes', 'hover'],
  ['yes', 'focus'],
] as const;

/** Tag: a status (info, ok, warn, error) with icon and word, a plain kind, or a group dot (1 to 6); medium or small; a link or not, at rest, hovered or focused. */
export function tagSet(theme: Theme, icons: ReadonlyMap<string, Icon>): ComponentSet {
  const variants = kinds.flatMap((kind) =>
    ['medium', 'small'].flatMap((size) =>
      linkStates.map(([link, state]) => ({
        props: [kind, size, link, state],
        design: tag(theme, icons, kind, size, link === 'yes', state),
      })),
    ),
  );
  return {
    key: 'tag',
    name: 'Tag',
    properties: ['Kind', 'Size', 'Link', 'State'],
    variants,
    width: 960,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

const statusIcons: Record<string, string> = {
  info: 'info',
  ok: 'check',
  warn: 'warn',
  error: 'close',
};

const tagWords: Record<string, string> = {
  info: 'Draft',
  ok: 'Published',
  warn: 'Pending',
  error: 'Failed',
  plain: 'New',
};

const stateStyles: Record<string, string> = {
  hover: ' style="border-color: var(--feitio-color-text); text-decoration-color: currentColor"',
  focus: ` style="${focusStyle}"`,
};

function tagMarkup([kind = '', size, link, state = 'default']: readonly string[]): string {
  const dot = kind.startsWith('dot-') ? kind.slice(4) : undefined;
  const plain = kind === 'plain';
  const status = !plain && dot === undefined && kind !== 'info' ? kind : undefined;
  const element = link === 'yes' ? 'a href="#"' : 'span';
  const attrs = [
    plain ? ' data-variant="plain"' : '',
    status ? ` data-status="${status}"` : '',
    size === 'small' ? ' data-size="small"' : '',
    dot ? ` data-dot="${dot}"` : '',
    stateStyles[state] ?? '',
  ].join('');
  const lead = dot
    ? '<span class="dot" aria-hidden="true"></span>'
    : !plain && size !== 'small'
      ? iconMarkup(statusIcons[kind] ?? 'info')
      : '';
  return `<${element} class="feitio-tag" data-ref${attrs}>${lead}${dot ? 'Folder' : (tagWords[kind] ?? kind)}</${element.split(' ')[0]}>`;
}

function tagSets(kit: Kit) {
  return [tagSet(kit.theme, new Map(kit.icons.map((i) => [i.name, i])))];
}

function tagReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'tag' ? tagMarkup(props) : undefined;
}

export const tagComponent: ComponentDefinition = {
  name: 'Tag',
  sets: tagSets,
  reference: tagReference,
};
