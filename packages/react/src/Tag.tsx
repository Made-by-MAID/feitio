import type { ReactElement, ReactNode } from 'react';
import { Icon } from './Icon.tsx';

const icons = { ok: 'check', warn: 'warn', error: 'close', info: 'info' } as const;

export interface TagProps {
  status?: 'ok' | 'warn' | 'error';
  /** plain: a kind, not a status ("New", "Scheduled"); no icon, no line, no status color (status is ignored). */
  variant?: 'plain';
  size?: 'small';
  /** A group's colour, 1 to 6, as a dot before the word; no icon, and status is ignored. */
  dot?: 1 | 2 | 3 | 4 | 5 | 6;
  /** The whole tag is this link. */
  href?: string;
  sprite?: string;
  children?: ReactNode;
}

/**
 * Tag: a short word about a state, with its icon, never color alone; plain for a kind, not a state;
 * dot for a group, its colour decorative beside the word. With href, the whole tag is the link.
 */
export function Tag({
  status,
  variant,
  size,
  dot,
  href,
  sprite,
  children,
}: TagProps): ReactElement {
  const plain = variant === 'plain' || dot !== undefined;
  const Element = href ? 'a' : 'span';
  return (
    <Element
      className="feitio-tag"
      href={href}
      data-variant={variant}
      data-status={plain ? undefined : status}
      data-size={size}
      data-dot={dot}
    >
      {dot !== undefined ? (
        <span className="dot" aria-hidden="true" />
      ) : (
        !plain && size !== 'small' && <Icon name={icons[status ?? 'info']} sprite={sprite} />
      )}
      {children}
    </Element>
  );
}
