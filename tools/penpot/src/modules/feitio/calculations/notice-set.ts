import type { FrameNode } from '../../design/data/node.ts';
import type { ComponentSet } from '../data/component-set.ts';
import type { Icon } from '../data/icon.ts';
import { corners, flex, frame, line, px, text } from './build.ts';
import { iconDesign } from './icon-design.ts';
import type { Theme } from './make-theme.ts';

const icons = { info: 'info', ok: 'check', warn: 'warn', error: 'close' } as const;
const copy = {
  info: ['Rascunho salvo', 'Ninguém vê este texto até você publicar.'],
  ok: ['Publicado', 'O post já aparece no mural e no LinkedIn.'],
  warn: ['Falta a imagem', 'O post sai sem arte se você publicar agora.'],
  error: ['Não deu para salvar', 'A conexão caiu. Suas mudanças estão aqui, tente de novo.'],
} as const;

function notice(
  theme: Theme,
  all: ReadonlyMap<string, Icon>,
  status: keyof typeof icons,
): FrameNode {
  const tone = status === 'info' ? undefined : status;
  const iconInk = theme.color(tone ?? 'text');
  const [title, body] = copy[status];
  const icon = {
    ...iconDesign(all.get(icons[status]) as Icon, 18.4, iconInk, { instance: true }),
    margin: [1.6, 0, 0, 0] as const,
  };
  // In Feitio's grid the title's row is as tall as the icon (18.4 + 1.6): the text below starts after it.
  const titleStyle = theme.text('tag', 'text');
  const below = Math.max(0, 20 - Math.round(titleStyle.size * titleStyle.lineHeight));
  const words = frame(
    'text',
    'text',
    [
      text('title', title, titleStyle, { h: 'fill', margin: [0, 0, below, 0] }),
      text('body', body, theme.text('tag-medium', 'text'), { h: 'fill' }),
    ],
    {
      h: 'fill',
      layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]),
    },
  );
  const inset = theme.num('space.3');
  return frame('notice', 'Notice', [icon, words], {
    h: 'fix',
    // 400 in the CSS, line included; the line sits outside the board.
    width: 398,
    layout: flex('row', theme.num('space.2'), [inset, inset, inset, inset]),
    fill: theme.color(tone ? `${tone}-surface` : 'surface-top'),
    stroke: line(theme, theme.color(tone ?? 'text-soft')),
    radius: corners(theme),
  });
}

/** Notice: what the person needs to know now, in the status colour (info, ok, warn, error), with icon, title and text. */
export function noticeSet(theme: Theme, all: ReadonlyMap<string, Icon>): ComponentSet {
  const variants = (['info', 'ok', 'warn', 'error'] as const).map((status) => ({
    props: [status],
    design: notice(theme, all, status),
  }));
  return { key: 'notice', name: 'Notice', properties: ['Status'], variants, width: 860 };
}
