import { timestampText } from '@feitio/vanilla/time/source';
import type { ReactElement } from 'react';

export interface TimestampProps {
  /** The instant (a Date or ISO text), or a day ("2026-12-17"), which stays that day in any zone. */
  value: Date | string;
  /** The now it is read against; the moment of rendering by default. */
  now?: Date | string;
  /** The language of the words (Intl): Portuguese by default. */
  lang?: string;
  timeZone?: string;
}

/**
 * Timestamp: a moment as a person reads it, relative up to a day, then the date, in São Paulo's time;
 * the exact one on hover and, after relative words, for screen readers.
 */
export function Timestamp({ value, now, lang, timeZone }: TimestampProps): ReactElement {
  const stamp = timestampText(value, now === undefined ? new Date() : new Date(now), {
    lang,
    timeZone,
  });
  return (
    <time
      className="feitio-timestamp"
      dateTime={stamp.datetime || undefined}
      title={stamp.exact || undefined}
    >
      {stamp.text}
      {stamp.relative && <span className="feitio-visually-hidden"> ({stamp.exact})</span>}
    </time>
  );
}
