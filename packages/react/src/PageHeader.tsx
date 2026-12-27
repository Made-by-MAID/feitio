import type { ReactElement, ReactNode } from 'react';
import { Breadcrumbs } from './Breadcrumbs.tsx';
import { Icon } from './Icon.tsx';
import { Tag } from './Tag.tsx';

export interface PageHeaderProps {
  title: string;
  /** One line about the page (a list page: what is in it). */
  lede?: string;
  /** The places above this page, the page itself being the current one. */
  trail?: { text: string; href: string }[];
  /** The name of the way back, for a screen reader (Breadcrumbs' own by default). */
  trailLabel?: string;
  /** One link back above the title ("← Agenda"), for a page one step deep; it takes the trail's place. */
  back?: { href: string; label: string };
  /** The thing's state, one Tag beside the title: its word and its status (none is information). */
  status?: { text: string; status?: 'ok' | 'warn' | 'error' };
  /** Up to 4 facts under the title, each an icon and a short value (32 characters). */
  facts?: { icon: string; text: string }[];
  /** The title's level: 1 at the top of a page (by default), 2 to 4 inside another one. */
  level?: 1 | 2 | 3 | 4;
  sprite?: string;
  /**
   * What can be done here: at most one primary Button, up to two others, the rest in a "More actions"
   * Menu. One that cannot run now stays, disabled, with the reason under it (class="reason").
   */
  actions?: ReactNode;
}

/**
 * PageHeader: the top of a page: the way back, the title and its one status, a line about it, up to
 * four facts and what can be done here. Page draws it as its header. On a phone it stacks.
 */
export function PageHeader({
  title,
  lede,
  trail = [],
  trailLabel,
  back,
  status,
  facts = [],
  level = 1,
  sprite,
  actions,
}: PageHeaderProps): ReactElement {
  const Title = `h${level}` as const;
  const hasActions =
    actions != null && actions !== false && !(typeof actions === 'string' && actions.trim() === '');
  return (
    <header className="feitio-page-header">
      {back ? (
        <a className="back" href={back.href}>
          <Icon name="arrow-left" sprite={sprite} />
          <span>{back.label}</span>
        </a>
      ) : (
        trail.length > 0 && (
          <Breadcrumbs items={trail} current={title} label={trailLabel} sprite={sprite} />
        )
      )}
      <div className="head">
        <div className="what">
          <Title>{title}</Title>
          {status && (
            <Tag status={status.status} sprite={sprite}>
              {status.text}
            </Tag>
          )}
          {lede && <p className="lede">{lede}</p>}
          {facts.length > 0 && (
            <ul className="facts">
              {facts.map((f) => (
                <li key={f.text}>
                  <Icon name={f.icon} sprite={sprite} />
                  <span>{f.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {hasActions && <div className="actions">{actions}</div>}
      </div>
    </header>
  );
}
