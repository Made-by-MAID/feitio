import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { button, none } from '../navigation/parts.ts';

/** 20rem from the side, 100% across from the top or the bottom (a 640px screen here); as tall as a 480px screen. */
const sideWidth = 320;
const acrossWidth = 640;
const screenHeight = 480;
const content = 'Only the reminders that match stay on the list: by person, by day, by status.';

/** A line along one edge: CSS border of one side, drawn as a board of the line's width. */
function edge(theme: Theme, across: boolean): FrameNode {
  const width = theme.num('border.width').value;
  return frame('edge', 'edge', [], {
    ...(across ? { h: 'fill', v: 'fix', height: width } : { h: 'fix', v: 'fill', width }),
    fill: theme.color('text'),
  });
}

function hairline(theme: Theme, key: string): FrameNode {
  return frame(key, key, [], {
    h: 'fill',
    v: 'fix',
    height: theme.num('border.width').value,
    fill: theme.color('line'),
  });
}

/** The header: the title, optional, and the small Close in the corner; a hairline under it when titled. */
function header(theme: Theme, close: Icon, titled: boolean): DesignNode[] {
  const row = frame(
    'header',
    'drawer-header',
    [
      ...(titled ? [text('title', 'Filters', theme.text('h3', 'text'))] : []),
      frame('push', 'push', [], { h: 'fill', v: 'fix', height: 1 }),
      {
        ...button(theme, { key: 'close', word: 'Close', icon: close }),
        margin: [1, 1, 1, 1] as const,
      },
    ],
    {
      h: 'fill',
      layout: flex(
        'row',
        theme.num('space.3'),
        [
          px(theme.num('space.2').value - 1),
          px(theme.num('space.3').value - 1),
          px(theme.num('space.2').value - 1),
          theme.num('space.4'),
        ],
        { align: 'center' },
      ),
    },
  );
  return titled ? [row, hairline(theme, 'header-rule')] : [row];
}

function panel(
  theme: Theme,
  close: Icon,
  side: string,
  titled: boolean,
  footed: boolean,
): FrameNode {
  const inset = theme.num('space.4');
  const across = side === 'top' || side === 'bottom';
  const body = frame(
    'body',
    'drawer-body',
    [text('text', content, theme.text('caption', 'text'), { h: 'fill' })],
    {
      h: 'fill',
      ...(across ? {} : { v: 'fill' as const }),
      layout: flex('column', theme.num('space.4'), [titled ? inset : px(0), inset, inset, inset]),
    },
  );
  const footer = frame(
    'footer',
    'drawer-footer',
    [
      {
        ...button(theme, { key: 'show', word: 'Show 12', variant: 'primary' }),
        margin: [1, 1, 1, 1] as const,
      },
    ],
    {
      h: 'fill',
      layout: flex(
        'row',
        theme.num('space.3'),
        [
          px(theme.num('space.3').value - 1),
          px(theme.num('space.4').value - 1),
          px(theme.num('space.3').value - 1),
          px(theme.num('space.4').value - 1),
        ],
        { align: 'center' },
      ),
    },
  );
  return frame(
    'panel',
    'panel',
    [
      ...header(theme, close, titled),
      body,
      ...(footed ? [hairline(theme, 'footer-rule'), footer] : []),
    ],
    { h: 'fill', ...(across ? {} : { v: 'fill' as const }), layout: flex('column', px(0), none()) },
  );
}

/** Drawer: the panel the scrim sits behind, entering from an edge, with its line on the edge toward the screen. */
function drawer(
  theme: Theme,
  close: Icon,
  side: string,
  titled: boolean,
  footed: boolean,
): FrameNode {
  const across = side === 'top' || side === 'bottom';
  const inner = panel(theme, close, side, titled, footed);
  const line = edge(theme, across);
  const children = side === 'end' || side === 'bottom' ? [line, inner] : [inner, line];
  return frame('drawer', 'Drawer', children, {
    h: 'fix',
    width: across ? acrossWidth : sideWidth,
    ...(across ? {} : { v: 'fix' as const, height: screenHeight }),
    layout: flex(across ? 'column' : 'row', px(0), none()),
    fill: theme.color('surface'),
  });
}

const forms = [
  ['end', 'yes', 'yes'],
  ['end', 'no', 'no'],
  ['start', 'yes', 'yes'],
  ['bottom', 'yes', 'yes'],
  ['top', 'yes', 'no'],
] as const;

/** Drawer from each edge, with its title and footer or without. */
export function drawerSet(theme: Theme, close: Icon): ComponentSet {
  const variants = forms.map(([side, title, footer]) => ({
    props: [side, title, footer],
    design: drawer(theme, close, side, title === 'yes', footer === 'yes'),
  }));
  return {
    key: 'drawer',
    name: 'Drawer',
    properties: ['Side', 'Title', 'Footer'],
    variants,
    width: 2200,
  };
}

/** The scrim behind an open Drawer or Dialog: the shadow colour at 45% over the screen. */
export function scrimSet(theme: Theme): ComponentSet {
  const shadow = theme.color('shadow');
  return {
    key: 'scrim',
    name: 'Scrim',
    properties: ['Screen'],
    variants: [
      {
        props: ['phone'],
        design: frame('scrim', 'Scrim', [], {
          h: 'fix',
          v: 'fix',
          width: 360,
          height: screenHeight,
          fill: { value: { ...shadow.value, opacity: 0.45 } },
        }),
      },
    ],
    width: 600,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function drawerMarkup([side = 'end', title, footer]: readonly string[]): string {
  const across = side === 'top' || side === 'bottom';
  const size = across
    ? `inline-size: ${acrossWidth}px`
    : `inline-size: ${sideWidth}px; block-size: ${screenHeight}px`;
  const attr = side === 'end' ? '' : ` data-side="${side}"`;
  const head = `<div class="drawer-header">${title === 'yes' ? '<h2>Filters</h2>' : ''}<button type="button" class="feitio-button close" data-size="small">${iconMarkup('close')}Close</button></div>`;
  const foot =
    footer === 'yes'
      ? '<div class="drawer-footer"><button type="button" class="feitio-button" data-variant="primary" data-size="small">Show 12</button></div>'
      : '';
  return `<div class="feitio-drawer" data-ref${attr} role="dialog" style="position: relative; inset: auto; display: flex; flex-direction: column; translate: none; ${size}">${head}<div class="drawer-body"><p style="margin: 0; font-size: var(--feitio-font-size-small); line-height: var(--feitio-line-height-text)">${content}</p></div>${foot}</div>`;
}

function drawerSets(kit: Kit) {
  return [drawerSet(kit.theme, kit.icon('close')), scrimSet(kit.theme)];
}

function drawerReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'drawer' ? drawerMarkup(props) : undefined;
}

export const drawerComponent: ComponentDefinition = {
  name: 'Drawer',
  sets: drawerSets,
  reference: drawerReference,
};
