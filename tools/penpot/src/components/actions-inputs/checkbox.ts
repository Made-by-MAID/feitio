import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';

/** Chrome's own checkbox, which Feitio keeps (accent-color: the ink): a 1.15rem box, white with a grey line, or inked with a white tick. */
function box(theme: Theme, checked: boolean, disabled: boolean): FrameNode {
  const size = 18.4;
  const white = { value: { hex: '#ffffff', opacity: 1 } };
  const ink = theme.color('text');
  return frame(
    'box',
    'box',
    checked
      ? [
          {
            kind: 'path',
            key: 'tick',
            name: 'tick',
            d: 'M0 4.6L3.7 8.3L10.6 0',
            h: 'fix',
            v: 'fix',
            width: 10.6,
            height: 8.3,
            at: { x: 3.9, y: 5 },
            stroke: { paint: white, width: px(2.3), style: 'solid', align: 'center' },
          },
        ]
      : [],
    {
      h: 'fix',
      v: 'fix',
      width: size,
      height: size,
      fill: checked ? ink : white,
      ...(checked
        ? {}
        : {
            stroke: {
              paint: { value: { hex: '#767676', opacity: 1 } },
              width: px(1),
              style: 'solid' as const,
              align: 'inner' as const,
            },
          }),
      radius: [px(3), px(3), px(3), px(3)],
      // Chrome greys a disabled box out.
      ...(disabled ? { opacity: 0.4 } : {}),
    },
  );
}

function checkbox(theme: Theme, checked: boolean, disabled: boolean): FrameNode {
  return frame(
    'checkbox',
    'Checkbox',
    [
      box(theme, checked, disabled),
      text('label', 'Notify me by email', theme.text('ui-body', disabled ? 'text-soft' : 'text')),
    ],
    {
      layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
      minH: 32,
    },
  );
}

/** Checkbox with its label: unchecked or checked, enabled or disabled. */
export function checkboxSet(theme: Theme): ComponentSet {
  const variants = ['no', 'yes'].flatMap((checked) =>
    ['default', 'disabled'].map((state) => ({
      props: [checked, state],
      design: checkbox(theme, checked === 'yes', state === 'disabled'),
    })),
  );
  return {
    key: 'checkbox',
    name: 'Checkbox',
    properties: ['Checked', 'State'],
    variants,
    width: 560,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function checkboxMarkup([checked, state]: readonly string[]): string {
  const attrs = `${checked === 'yes' ? ' checked' : ''}${state === 'disabled' ? ' disabled' : ''}`;
  return `<label class="feitio-choice" data-ref><input type="checkbox"${attrs}>Notify me by email</label>`;
}

function checkboxSets(kit: Kit) {
  return [checkboxSet(kit.theme)];
}

function checkboxReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'checkbox' ? checkboxMarkup(props) : undefined;
}

export const checkboxComponent: ComponentDefinition = {
  name: 'Checkbox',
  sets: checkboxSets,
  reference: checkboxReference,
};
