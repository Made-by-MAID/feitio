import type { DesignNode, FrameNode } from '../../design/data/node.ts';
import type { ComponentSet } from '../data/component-set.ts';
import type { Icon } from '../data/icon.ts';
import { corners, flex, frame, line, px, text } from './build.ts';
import { iconDesign } from './icon-design.ts';
import type { Theme } from './make-theme.ts';

const statuses = { info: 'info', ok: 'check', warn: 'warn', error: 'close' } as const;
const words: Record<string, string> = {
  info: 'Rascunho',
  ok: 'Publicado',
  warn: 'Pendente',
  error: 'Falhou',
  plain: 'Novo',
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
    [...lead, text('label', dot !== undefined ? 'Pasta' : (words[kind] ?? kind), style)],
    {
      layout: flex('row', theme.num('space.1'), [block, inline, block, inline], {
        align: 'center',
      }),
      fill: theme.color(plain ? 'surface-raised' : status ? `${status}-surface` : 'surface-top'),
      // A plain tag's border is transparent in the CSS: its ground shows through it.
      stroke: line(theme, theme.color(plain ? 'surface-raised' : (status ?? 'text-soft'))),
      radius: corners(theme),
    },
  );
}

/** Tag: a status (info, ok, warn, error) with icon and word, a plain kind, or a group dot (1 to 6); medium or small; a link or not. */
export function tagSet(theme: Theme, icons: ReadonlyMap<string, Icon>): ComponentSet {
  const variants = kinds.flatMap((kind) =>
    ['medium', 'small'].flatMap((size) =>
      ['no', 'yes'].map((link) => ({
        props: [kind, size, link],
        design: tag(theme, icons, kind, size, link === 'yes'),
      })),
    ),
  );
  return { key: 'tag', name: 'Tag', properties: ['Kind', 'Size', 'Link'], variants, width: 720 };
}
