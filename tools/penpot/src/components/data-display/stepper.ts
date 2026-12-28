import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { DesignNode, FrameNode, Paint } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import { iconDesign } from '../../modules/feitio/calculations/icon-design.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import type { Icon } from '../../modules/feitio/data/icon.ts';
import { iconMarkup } from '../../modules/render/calculations/markup.ts';
import { inherited, lineRoom, restyled, round, wideLine } from './parts.ts';

type Step = { readonly name: string; readonly state: string; readonly detail: string };

const runs: Record<string, readonly Step[]> = {
  current: [
    { name: 'Idea', state: 'done', detail: 'Dec 20' },
    { name: 'Text', state: 'done', detail: 'Dec 22' },
    { name: 'Art', state: 'current', detail: 'Now' },
    { name: 'Schedule', state: 'upcoming', detail: 'Dec 30' },
  ],
  error: [
    { name: 'Idea', state: 'done', detail: 'Dec 20' },
    { name: 'Text', state: 'done', detail: 'Dec 22' },
    { name: 'Art', state: 'error', detail: 'The image did not load' },
    { name: 'Schedule', state: 'upcoming', detail: 'Dec 30' },
  ],
};

const rings: Record<string, string> = {
  done: 'text',
  current: 'accent',
  upcoming: 'line',
  error: 'error',
};

/** The round mark: a check when done, the number to come, ! in wine when it failed; the current one ringed in orange. */
function mark(theme: Theme, check: Icon, step: Step, index: number): FrameNode {
  const border = theme.num('border.width').value;
  const ring = 2 * border;
  const size = theme.num('space.3').value * 1.75 - 2 * ring;
  const ink: Paint = theme.color(
    step.state === 'done' ? 'surface' : step.state === 'error' ? 'error' : 'text',
  );
  const inside: DesignNode =
    step.state === 'done'
      ? iconDesign(check, 16, ink, { instance: true })
      : text(
          'sign',
          step.state === 'error' ? '!' : String(index + 1),
          restyled(theme, 'caption', step.state === 'error' ? 'error' : 'text', {
            weight: theme.num('font-weight.heavy').value,
          }),
        );
  const current = step.state === 'current';
  const offset = 2 * border;
  return frame('mark', 'mark', [inside], {
    h: 'fix',
    v: 'fix',
    width: size,
    height: size,
    layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], {
      align: 'center',
      justify: 'center',
    }),
    fill: theme.color(step.state === 'done' ? 'text' : 'surface'),
    stroke: wideLine(theme.color(rings[step.state] as string), ring),
    margin: lineRoom(ring),
    radius: round(size / 2),
    // The current step's outline, two borders off: the page's colour in the offset, the accent beyond.
    ...(current
      ? {
          halo: wideLine(theme.color('surface'), ring + offset),
          shadows: [
            {
              value: {
                x: 0,
                y: 0,
                blur: 0,
                spread: ring + offset + theme.num('focus.width').value,
                color: theme.color('accent').value,
              },
            },
          ],
        }
      : {}),
  });
}

function words(theme: Theme, step: Step, down: boolean): FrameNode {
  const nameInk = down && step.state === 'error' ? 'error' : 'text';
  return frame(
    'text',
    'text',
    [
      text('name', step.name, inherited(theme, 'ui-body-bold', nameInk), { h: 'fill' }),
      text('detail', step.detail, theme.text('caption', 'text-soft'), { h: 'fill' }),
    ],
    {
      h: 'fill',
      layout: flex('column', theme.num('space.1'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** Across: the mark and the line to the next step on top, the words below, every step as wide. */
function acrossStep(
  theme: Theme,
  check: Icon,
  step: Step,
  index: number,
  last: boolean,
): FrameNode {
  const inset = theme.num('space.1').value;
  const connector = frame('line', 'line', [], {
    h: 'fill',
    v: 'fix',
    height: 2 * theme.num('border.width').value,
    fill: theme.color('line'),
    margin: [0, inset, 0, inset],
  });
  const head = frame(
    'head',
    'head',
    [mark(theme, check, step, index), ...(last ? [] : [connector])],
    {
      h: 'fill',
      layout: flex('row', px(0), [px(0), px(0), px(0), px(0)], { align: 'center' }),
      margin: [0, 0, theme.num('space.2').value, 0],
    },
  );
  const body = {
    ...words(theme, step, false),
    margin: [0, theme.num('space.2').value, 0, 0] as const,
  };
  return frame(`step-${index}`, step.name, [head, body], {
    h: 'fill',
    layout: flex('column', px(0), [px(0), px(0), px(0), px(0)]),
  });
}

function downStep(theme: Theme, check: Icon, step: Step, index: number): FrameNode {
  return frame(
    `step-${index}`,
    step.name,
    [mark(theme, check, step, index), words(theme, step, true)],
    {
      h: 'fill',
      layout: flex('row', theme.num('space.3'), [px(0), px(0), px(0), px(0)]),
    },
  );
}

function stepper(theme: Theme, check: Icon, orientation: string, progress: string): FrameNode {
  const steps = runs[progress] as readonly Step[];
  const down = orientation === 'down';
  return frame(
    'stepper',
    'Stepper',
    steps.map((step, i) =>
      down
        ? downStep(theme, check, step, i)
        : acrossStep(theme, check, step, i, i === steps.length - 1),
    ),
    {
      h: 'fix',
      width: down ? 360 : 640,
      layout: down
        ? flex('column', theme.num('space.3'), [px(0), px(0), px(0), px(0)])
        : flex('row', px(0), [px(0), px(0), px(0), px(0)]),
    },
  );
}

/** Stepper: the fixed steps of a process, done, current (the orange ring), upcoming or failed; across, or down as a timeline. */
export function stepperSet(theme: Theme, check: Icon): ComponentSet {
  const variants = ['across', 'down'].flatMap((orientation) =>
    ['current', 'error'].map((progress) => ({
      props: [orientation, progress],
      design: stepper(theme, check, orientation, progress),
    })),
  );
  return {
    key: 'stepper',
    name: 'Stepper',
    properties: ['Orientation', 'Progress'],
    variants,
    width: 1400,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function stepMarkup(step: Step, index: number): string {
  const sign =
    step.state === 'done' ? iconMarkup('check') : step.state === 'error' ? '!' : String(index + 1);
  const current = step.state === 'current' ? ' aria-current="step"' : '';
  return `<li data-state="${step.state}"${current}><span class="mark" aria-hidden="true">${sign}</span><span class="text"><span class="name">${step.name}</span><span class="detail">${step.detail}</span></span></li>`;
}

function stepperMarkup([orientation, progress = 'current']: readonly string[]): string {
  const down = orientation === 'down';
  const steps = (runs[progress] ?? []).map(stepMarkup).join('');
  return `<ol class="feitio-stepper" data-ref aria-label="Post steps"${down ? ' data-orientation="down"' : ''} style="width: ${down ? 360 : 640}px">${steps}</ol>`;
}

function stepperSets(kit: Kit) {
  return [stepperSet(kit.theme, kit.icon('check'))];
}

function stepperReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'stepper' ? stepperMarkup(props) : undefined;
}

export const stepperComponent: ComponentDefinition = {
  name: 'Stepper',
  sets: stepperSets,
  reference: stepperReference,
};
