import { type ReactElement, useRef } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { wireTabList } from './actions/wire.ts';

export interface TabItem {
  /** One or two words. */
  text: string;
  href: string;
  current?: boolean;
  /** A number, when it helps (texts in the round, events in the history). */
  count?: number;
  /** The count in words, for a screen reader ("3 texts"); the number alone by default. */
  countLabel?: string;
}

export interface TabListProps {
  /** What the tabs are, for a screen reader ("Parts of this post"). */
  label: string;
  items: TabItem[];
}

/**
 * TabList: the parts of one thing side by side, each its own page (a link, aria-current="page" on the
 * current one). Words only: the current one in ink with a thick stroke on the hairline. On a phone the
 * row scrolls sideways, opens with the current tab in view and fades at the ends while there is more.
 */
export function TabList({ label, items }: TabListProps): ReactElement {
  const ref = useRef<HTMLElement>(null);
  useElementBehavior(ref, 'tabs', wireTabList);
  return (
    <nav className="feitio-tabs" aria-label={label} ref={ref}>
      <ul>
        {items.map((i) => (
          <li key={i.href}>
            <a href={i.href} aria-current={i.current ? 'page' : undefined}>
              <span className="text">{i.text}</span>
              {i.count !== undefined && (
                <span className="count">
                  <span aria-hidden="true">{i.count}</span>
                  <span className="feitio-visually-hidden">{i.countLabel ?? String(i.count)}</span>
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
