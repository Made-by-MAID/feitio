import type { ReactElement, ReactNode } from 'react';
import { PageHeader } from './PageHeader.tsx';

export interface PageProps {
  layout?: 'dashboard' | 'sections' | 'detail' | 'board';
  /** detail only: full for long lines (a table of settings). */
  width?: 'reading' | 'full';
  title: string;
  lede?: string;
  /** The places above this page, the page itself being the current one. */
  trail?: { text: string; href: string }[];
  /** The name of the way back, for a screen reader (Breadcrumbs' own by default). */
  trailLabel?: string;
  /** One link back above the title ("← Agenda"), for a page one step deep; it takes the trail's place. */
  back?: { href: string; label: string };
  /** The thing's state, one Tag beside the title (PageHeader's). */
  status?: { text: string; status?: 'ok' | 'warn' | 'error' };
  /** Up to 4 facts under the title, each an icon and a short value (PageHeader's). */
  facts?: { icon: string; text: string }[];
  /** What can be done here, beside the title (PageHeader's actions). */
  actions?: ReactNode;
  /** The name of the detail's summary, for a screen reader. */
  asideLabel?: string;
  sprite?: string;
  /** main by default; div where the page already has its main (an example in the docs), its title then an h2. */
  as?: 'main' | 'div';
  /** As a div, the title's level under the headings around it (2 to 4, 2 by default). */
  level?: 2 | 3 | 4;
  /**
   * The detail's summary, beside the content; only the detail has one, other layouts drop it. No summary is
   * null or undefined: a component that renders nothing still makes the column.
   */
  aside?: ReactNode;
  children?: ReactNode;
}

/** Page: a page's frame inside an AppShell: its header (a PageHeader), and its content in one of four layouts. */
export function Page({
  layout = 'sections',
  width,
  title,
  lede,
  trail = [],
  trailLabel,
  back,
  status,
  facts,
  actions,
  asideLabel = 'Resumo',
  sprite,
  as: Tag = 'main',
  level = 2,
  aside,
  children,
}: PageProps): ReactElement {
  // No summary: null, undefined, false, 0 or blank text (as with `count && <Summary />`).
  const hasAside =
    aside != null &&
    aside !== false &&
    aside !== 0 &&
    !(typeof aside === 'string' && aside.trim() === '');
  return (
    <Tag
      className="feitio-page"
      data-layout={layout}
      data-width={layout === 'detail' && width === 'full' ? 'full' : undefined}
    >
      <PageHeader
        title={title}
        lede={lede}
        trail={trail}
        trailLabel={trailLabel}
        back={back}
        status={status}
        facts={facts}
        level={Tag === 'main' ? 1 : level}
        sprite={sprite}
        actions={actions}
      />
      {layout === 'detail' ? (
        <div className="feitio-page-detail">
          {hasAside && (
            <aside className="aside" aria-label={asideLabel}>
              {aside}
            </aside>
          )}
          <div className="main">{children}</div>
        </div>
      ) : (
        children
      )}
    </Tag>
  );
}
