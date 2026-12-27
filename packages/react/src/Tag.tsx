import type { ReactElement, ReactNode } from 'react';
import { Icon } from './Icon.tsx';

const icons = { ok: 'check', warn: 'warn', error: 'close', info: 'info' } as const;

export interface TagProps {
  status?: 'ok' | 'warn' | 'error';
  /** plain: a kind, not a status ("New", "Scheduled"); no icon, no line, no status color (status is ignored). */
  variant?: 'plain';
  size?: 'small';
  sprite?: string;
  children?: ReactNode;
}

/** Tag: a short word about a state, with its icon, never color alone; plain for a kind, not a state. */
export function Tag({ status, variant, size, sprite, children }: TagProps): ReactElement {
  const plain = variant === 'plain';
  return (
    <span
      className="feitio-tag"
      data-variant={variant}
      data-status={plain ? undefined : status}
      data-size={size}
    >
      {!plain && size !== 'small' && <Icon name={icons[status ?? 'info']} sprite={sprite} />}
      {children}
    </span>
  );
}
