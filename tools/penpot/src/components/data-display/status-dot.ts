import type { ComponentDefinition, Kit } from '../../modules/catalog/data/component-definition.ts';
import type { FrameNode } from '../../modules/design/data/node.ts';
import { flex, frame, px, text } from '../../modules/feitio/calculations/build.ts';
import type { Theme } from '../../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../../modules/feitio/data/component-set.ts';
import { inherited, lineRoom, round, wideLine } from './parts.ts';

const tones = ['ok', 'warn', 'error', 'off'] as const;
const words: Record<string, string> = { ok: 'Running', warn: 'Idle', error: 'Failed', off: 'Off' };

/** The lamp: 0.55em of the word (20px), filled in the tone, or an empty ring twice the border wide. */
function lamp(theme: Theme, tone: string, pulse: boolean): FrameNode {
  const size = 20 * 0.55;
  const ring = 2 * theme.num('border.width').value;
  const pulsing = pulse ? { opacity: 0.4 } : {};
  if (tone === 'off') {
    return frame('lamp', 'lamp', [], {
      h: 'fix',
      v: 'fix',
      width: size - 2 * ring,
      height: size - 2 * ring,
      stroke: wideLine(theme.color('text-soft'), ring),
      margin: lineRoom(ring),
      radius: round(size / 2 - ring),
      ...pulsing,
    });
  }
  return frame('lamp', 'lamp', [], {
    h: 'fix',
    v: 'fix',
    width: size,
    height: size,
    fill: theme.color(tone),
    radius: round(size / 2),
    ...pulsing,
  });
}

function statusDot(theme: Theme, tone: string, pulse: boolean): FrameNode {
  return frame(
    'status-dot',
    'StatusDot',
    [
      lamp(theme, tone, pulse),
      text('word', words[tone] ?? tone, inherited(theme, 'ui-body-bold', 'text')),
    ],
    {
      layout: flex('row', theme.num('space.2'), [px(0), px(0), px(0), px(0)], { align: 'center' }),
    },
  );
}

/** StatusDot: a live state with its word: ok, warn and error filled, off an empty ring; pulsing (drawn mid-breath) or still. */
export function statusDotSet(theme: Theme): ComponentSet {
  const variants = tones.flatMap((tone) =>
    ['no', 'yes'].map((pulse) => ({
      props: [tone, pulse],
      design: statusDot(theme, tone, pulse === 'yes'),
    })),
  );
  return {
    key: 'status-dot',
    name: 'StatusDot',
    properties: ['Tone', 'Pulse'],
    variants,
    width: 640,
  };
}

// The HTML Feitio renders for each variant, for the comparison with Feitio's CSS.

function statusDotMarkup([tone = 'ok', pulse]: readonly string[]): string {
  // The pulse is an animation: the comparison stops it at its middle, where the lamp is at 0.4.
  const lampStyle = pulse === 'yes' ? ' style="animation: none; opacity: 0.4"' : '';
  return `<span class="feitio-status-dot" data-ref data-tone="${tone}"${pulse === 'yes' ? ' data-pulse' : ''}><span class="lamp" aria-hidden="true"${lampStyle}></span>${words[tone]}</span>`;
}

function statusDotSets(kit: Kit) {
  return [statusDotSet(kit.theme)];
}

function statusDotReference(setKey: string, props: readonly string[]): string | undefined {
  return setKey === 'status-dot' ? statusDotMarkup(props) : undefined;
}

export const statusDotComponent: ComponentDefinition = {
  name: 'StatusDot',
  sets: statusDotSets,
  reference: statusDotReference,
};
