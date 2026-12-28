import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { focusStyle } from '../../modules/render/calculations/markup.ts';
import { focusRing } from './focus-ring.ts';

/** The track: 2.75rem by 1.5rem with its line (outside the board), round ends; the knob 2px inside it. */
function track(theme: Theme, on: boolean, state: string): FrameNode {
  const border = theme.num('border.width').value;
  const knob = 24 - 6;
  const round = px(16);
  const room = 2;
  return frame(
    'track',
    'track',
    [
      {
        kind: 'ellipse',
        key: 'knob',
        name: 'knob',
        h: 'fix',
        v: 'fix',
        width: knob,
        height: knob,
        // On, it slides 1.25rem along the track.
        at: { x: room + (on ? 20 : 0), y: room },
        fill: theme.color(on ? 'surface' : 'text'),
      },
    ],
    {
      h: 'fix',
      v: 'fix',
      width: 44 - 2 * border,
      height: 24 - 2 * border,
      fill: theme.color(on ? 'text' : 'surface-raised'),
      stroke: line(theme, theme.color('text'), state === 'disabled' ? 'dashed' : 'solid'),
      radius: [round, round, round, round],
      margin: [border, border, border, border],
      ...(state === 'focus' ? focusRing(theme) : {}),
    },
  );
}

function toggle(theme: Theme, on: boolean, state: string): FrameNode {
  const disabled = state === 'disabled';
  return frame(
    'switch',
    'Switch',
    [
      track(theme, on, state),
      text('label', 'Reminders', theme.text('ui-body', disabled ? 'text-soft' : 'text')),
      text('state', on ? 'On' : 'Off', theme.text('ui-small', 'text-soft')),
    ],
    {
      // The track's line sits in a margin of its width, so the gap is the CSS one.
      layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
      minH: 40,
    },
  );
}

/** Switch: off or on, its state also in words; at rest, focused, disabled (the track dashed). */
export function switchSet(theme: Theme): ComponentSet {
  const variants = ['no', 'yes'].flatMap((on) =>
    ['default', 'focus', 'disabled'].map((state) => ({
      props: [on, state],
      design: toggle(theme, on === 'yes', state),
    })),
  );
  return { key: 'switch', name: 'Switch', properties: ['On', 'State'], variants, width: 760 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function switchMarkup([on, state]: readonly string[]): string {
  const attrs = [
    on === 'yes' ? ' checked' : '',
    state === 'disabled' ? ' disabled' : '',
    state === 'focus' ? ` style="${focusStyle}"` : '',
  ].join('');
  return `<label class="feitio-switch" data-ref><input type="checkbox" role="switch"${attrs}>Reminders<span class="state">${on === 'yes' ? 'On' : 'Off'}</span></label>`;
}

function switchSets(kit: Kit) {
  return [switchSet(kit.theme)];
}

function switchReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'switch' ? switchMarkup(props) : undefined;
}

export const switchComponent: ComponentDefinition = {
  name: 'Switch',
  sets: switchSets,
  reference: switchReference,
};
