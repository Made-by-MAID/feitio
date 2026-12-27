import { type ReactElement, type ReactNode, useEffect, useRef } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { wireChat } from './actions/wire.ts';
import { Tag } from './Tag.tsx';

export interface ProposalCardWords {
  pending?: string;
  accepted?: string;
  refused?: string;
  accept?: string;
  refuse?: string;
  /** The label of the one-line reason, with askReason. */
  reason?: string;
}

export interface ProposalCardProps {
  id: string;
  /** What the change is ("Mover “Versões fixas” para terça"). */
  title: string;
  status?: 'pending' | 'accepted' | 'refused';
  /** What changes, from what to what, one line each. */
  changes?: string[];
  /** Where the whole difference is, when it is long. */
  diff?: { href: string; text: string };
  /** Once decided: who decided and when, or the reason given. */
  record?: string;
  /** Refuse opens a one-line field for the reason before it refuses. */
  askReason?: boolean;
  words?: ProposalCardWords;
  /** A long change, in place (a DiffView). */
  children?: ReactNode;
  onAccept?: () => void;
  /** Refused, with the reason when one was given. */
  onRefuse?: (reason?: string) => void;
}

const TONE = { pending: 'warn', accepted: 'ok', refused: 'error' } as const;

/**
 * ProposalCard: only inside a ChatThread, a change the other side proposes, accepted or refused right
 * there. Accept is the card's one orange; nothing asks "are you sure". Decided, it stays as a record.
 */
export function ProposalCard({
  id,
  title,
  status = 'pending',
  changes = [],
  diff,
  record,
  askReason,
  words = {},
  children,
  onAccept,
  onRefuse,
}: ProposalCardProps): ReactElement {
  const ref = useRef<HTMLElement>(null);
  useElementBehavior(ref, 'chat', wireChat);
  const handlers = useRef({ onAccept, onRefuse });
  handlers.current = { onAccept, onRefuse };
  useEffect(() => {
    const card = ref.current;
    if (!card) return;
    function decide(event: Event): void {
      const { decision, reason } = (event as CustomEvent<{ decision: string; reason?: string }>)
        .detail;
      if (decision === 'accepted') handlers.current.onAccept?.();
      else handlers.current.onRefuse?.(reason);
    }
    card.addEventListener('feitio-proposal-decide', decide);
    return () => card.removeEventListener('feitio-proposal-decide', decide);
  }, []);
  const w = {
    pending: 'Aguardando você',
    accepted: 'Aceita',
    refused: 'Recusada',
    accept: 'Aceitar',
    refuse: 'Recusar',
    reason: 'Por que recusar? (opcional)',
    ...words,
  };
  return (
    <article
      className="feitio-proposal"
      id={id}
      data-status={status}
      aria-labelledby={`${id}-title`}
      ref={ref}
    >
      <div className="head">
        <strong id={`${id}-title`}>{title}</strong>
        <Tag status={TONE[status]} size="small">
          {w[status]}
        </Tag>
      </div>
      {changes.length > 0 && (
        <ul className="changes">
          {changes.map((change) => (
            <li key={change}>{change}</li>
          ))}
        </ul>
      )}
      {children}
      {diff && (
        <a className="feitio-link" href={diff.href}>
          {diff.text}
        </a>
      )}
      {status === 'pending' && (
        <div className="actions">
          <button
            type="button"
            className="feitio-button"
            data-variant="primary"
            data-size="small"
            data-decide="accept"
          >
            {w.accept}
          </button>
          <button type="button" className="feitio-button" data-size="small" data-decide="refuse">
            {w.refuse}
          </button>
        </div>
      )}
      {status === 'pending' && askReason && (
        <form className="reason" hidden>
          <label className="feitio-label" htmlFor={`${id}-reason`}>
            {w.reason}
          </label>
          <div className="line">
            <input
              className="feitio-input"
              type="text"
              id={`${id}-reason`}
              name="reason"
              autoComplete="off"
            />
            <button type="submit" className="feitio-button" data-size="small">
              {w.refuse}
            </button>
          </div>
        </form>
      )}
      {status !== 'pending' && record && <p className="record">{record}</p>}
    </article>
  );
}
