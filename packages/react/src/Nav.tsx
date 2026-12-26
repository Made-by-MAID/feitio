import type { ReactElement } from 'react';
import { Icon } from './Icon.tsx';

export interface NavItem {
  text: string;
  href: string;
  current?: boolean;
  icon?: string;
  /** How many wait there, in a badge at the end. */
  count?: number;
  /** The count in words, for a screen reader ("4 a revisar"); the number alone by default. */
  countLabel?: string;
}

export interface NavGroup {
  title?: string;
  items: NavItem[];
}

export interface NavProps {
  groups: NavGroup[];
  label?: string;
  /** A rail of icons only (every item needs its icon); the text is still each link's name. */
  collapsed?: boolean;
  sprite?: string;
}

/**
 * Nav: the side navigation of a product, in groups, the current page marked; an item may carry a count,
 * and collapsed makes it a rail of icons.
 */
export function Nav({ groups, label, collapsed, sprite }: NavProps): ReactElement {
  return (
    <nav className="feitio-nav" aria-label={label} data-collapsed={collapsed ? '' : undefined}>
      {groups.map((g, n) => (
        <div className="group" key={g.title ?? n}>
          {g.title && <p className="group-title">{g.title}</p>}
          <ul>
            {g.items.map((i) => (
              <li key={i.href}>
                <a href={i.href} aria-current={i.current ? 'page' : undefined}>
                  {i.icon && <Icon name={i.icon} sprite={sprite} />}
                  <span className="text">{i.text}</span>
                  {i.count !== undefined && (
                    <span className="count">
                      <span aria-hidden="true">{i.count}</span>
                      <span className="feitio-visually-hidden">
                        {i.countLabel ?? String(i.count)}
                      </span>
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
