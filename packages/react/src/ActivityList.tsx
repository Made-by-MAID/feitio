import type { ReactElement } from 'react';
import { Avatar } from './Avatar.tsx';
import { Details } from './Details.tsx';
import { Timestamp } from './Timestamp.tsx';

export interface Activity {
  /** Who did it: "MAID", "Você", "A rotina da noite". */
  who: string;
  /** What they did, after the name. */
  what: string;
  /** When (an instant or a day), read by Timestamp. */
  at: Date | string;
  avatar?: { name?: string; src?: string; variant?: 'ink' | 'system' };
  /** The long part, closed in a Details. */
  detail?: string;
}

export interface ActivityListProps {
  label: string;
  items: Activity[];
  /** What it says with nothing in it. */
  empty?: string;
  detailsLabel?: string;
  now?: Date | string;
  lang?: string;
  timeZone?: string;
  sprite?: string;
}

/** ActivityList: who did what, and when, the newest first; with nothing yet, it says so. */
export function ActivityList({
  label,
  items,
  empty = 'Nada aconteceu aqui ainda.',
  detailsLabel = 'Detalhes',
  now,
  lang,
  timeZone,
  sprite,
}: ActivityListProps): ReactElement {
  if (items.length === 0) return <p className="feitio-activity-empty">{empty}</p>;
  return (
    <ul className="feitio-activity" aria-label={label}>
      {items.map((item) => (
        <li key={`${item.who}-${String(item.at)}-${item.what}`}>
          <Avatar
            name={item.avatar?.name ?? item.who}
            src={item.avatar?.src}
            variant={item.avatar?.variant}
            size="small"
            decorative
          />
          <div className="event">
            <p>
              <strong>{item.who}</strong> {item.what}{' '}
              <span className="when">
                <span aria-hidden="true">· </span>
                <Timestamp value={item.at} now={now} lang={lang} timeZone={timeZone} />
              </span>
            </p>
            {item.detail && (
              <Details summary={detailsLabel} sprite={sprite}>
                {item.detail}
              </Details>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
