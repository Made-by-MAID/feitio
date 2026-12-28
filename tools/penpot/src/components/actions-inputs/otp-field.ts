import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode, Stroke } from '../../modules/design/data/node.ts';
import { corners, flex, frame, line, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

const length = 6;

/** The code each state holds, and the box that takes the focus ring (where the next character goes). */
const codes: Record<string, { code: string; active?: number }> = {
  empty: { code: '' },
  focus: { code: '482', active: 3 },
  filled: { code: '482915' },
  error: { code: '482915' },
  disabled: { code: '482915' },
};

/** Wrong: the line doubled inward (an inset shadow of its width), all in wine. */
function boxLine(theme: Theme, state: string): Stroke {
  const border = theme.num('border.width').value;
  if (state === 'error')
    return { paint: theme.color('error'), width: px(2 * border), style: 'solid', align: 'center' };
  return line(theme, theme.color('text'), state === 'disabled' ? 'dashed' : 'solid');
}

/** The ring of the active box: the accent, 1px (the border's width) away from its line. */
function activeRing(theme: Theme): Pick<FrameNode, 'halo' | 'shadows'> {
  const border = theme.num('border.width').value;
  const focus = theme.num('focus.width').value;
  return {
    halo: { paint: theme.color('surface'), width: px(2 * border), style: 'solid', align: 'outer' },
    shadows: [
      {
        value: {
          x: 0,
          y: 0,
          blur: 0,
          spread: 2 * border + focus,
          color: theme.color('accent').value,
        },
      },
    ],
  };
}

function box(theme: Theme, state: string, i: number): FrameNode {
  const { code, active } = codes[state] as { code: string; active?: number };
  const border = theme.num('border.width').value;
  const disabled = state === 'disabled';
  const ink = disabled ? 'text-soft' : 'text';
  const character = code[i];
  return frame(
    `box-${i + 1}`,
    `box ${i + 1}`,
    character ? [text('character', character, theme.text('h3', ink))] : [],
    {
      h: 'fix',
      v: 'fix',
      // 44 + 4 wide and 44 + 16 tall in the CSS, the line included.
      width: theme.num('control.min-size').value + theme.num('space.1').value - 2 * border,
      height: theme.num('control.min-size').value + theme.num('space.3').value - 2 * border,
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
        align: 'center',
        justify: 'center',
      }),
      fill: theme.color(disabled ? 'surface-raised' : 'surface-top'),
      stroke: boxLine(theme, state),
      radius: corners(theme),
      margin: [border, border, border, border],
      ...(i === active ? activeRing(theme) : {}),
    },
  );
}

function otp(theme: Theme, state: string): FrameNode {
  const _border = theme.num('border.width').value;
  return frame(
    'otp',
    'OtpField',
    Array.from({ length }, (_, i) => box(theme, state, i)),
    {
      // Each box's line sits in a margin of its width, so the gap is the CSS one.
      layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** OtpField: one box per character; empty, being typed (the ring on the next box), filled, wrong, disabled. */
export function otpFieldSet(theme: Theme): ComponentSet {
  const variants = Object.keys(codes).map((state) => ({
    props: [state],
    design: otp(theme, state),
  }));
  return { key: 'otp-field', name: 'OtpField', properties: ['State'], variants, width: 900 };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function otpMarkup([state = 'empty']: readonly string[]): string {
  const { code, active } = codes[state] as { code: string; active?: number };
  const attrs = `${state === 'error' ? ' aria-invalid="true"' : ''}${state === 'disabled' ? ' disabled' : ''}`;
  const boxes = Array.from({ length }, (_, i) => {
    // The ring the focus within turns on, written as its CSS.
    const ring =
      i === active
        ? ' style="outline: var(--feitio-focus-width) solid var(--feitio-color-accent); outline-offset: var(--feitio-border-width)"'
        : '';
    return `<span class="box"${ring}>${code[i] ?? ''}</span>`;
  }).join('');
  return `<span class="feitio-otp" data-ref data-length="6"><input type="text" inputmode="numeric" value="${code}"${attrs}><span class="boxes" aria-hidden="true">${boxes}</span></span>`;
}

function otpFieldSets(kit: Kit) {
  return [otpFieldSet(kit.theme)];
}

function otpFieldReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'otp-field' ? otpMarkup(props) : undefined;
}

export const otpFieldComponent: ComponentDefinition = {
  name: 'OtpField',
  sets: otpFieldSets,
  reference: otpFieldReference,
};
