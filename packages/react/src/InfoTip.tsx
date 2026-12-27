import { fillWords, INFOTIP_WORDS, type InfoTipWords } from '@feitio/vanilla/infotip/source';
import { type ReactElement, useRef } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { wireInfoTip } from './actions/wire.ts';

export type { InfoTipWords };

export interface InfoTipProps {
  /** The bubble's id: the "i" points to it. */
  id: string;
  /** What it explains, as the heading says it: the button is "About <heading>". */
  heading: string;
  /** The explanation: plain text, up to about 40 words, no links. */
  text: string;
  words?: Partial<InfoTipWords>;
}

/**
 * InfoTip: a small "i" beside a heading that explains how that part works, on hover (the one thing
 * that opens on hover, by WCAG 1.4.13): after the pointer rests on it, at once on the keyboard's
 * focus, on a tap on a phone; it stays while the pointer is on the "i" or the bubble and a second
 * after; Esc closes it. Put it beside the heading, not inside it.
 */
export function InfoTip({ id, heading, text, words }: InfoTipProps): ReactElement {
  const ref = useRef<HTMLSpanElement>(null);
  useElementBehavior(ref, 'infotip', wireInfoTip);
  const said = { ...INFOTIP_WORDS, ...words };
  return (
    <span className="feitio-infotip" ref={ref}>
      <button type="button" aria-label={fillWords(said.about, { heading })} aria-describedby={id}>
        i
      </button>
      <span className="feitio-infotip-bubble" id={id} role="tooltip" popover="manual">
        {text}
      </span>
    </span>
  );
}
