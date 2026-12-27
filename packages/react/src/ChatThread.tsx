import { markdownHtml } from '@feitio/vanilla/text/source';
import { type ReactElement, type ReactNode, useEffect, useRef } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { wireChat } from './actions/wire.ts';

export interface ChatMessage {
  id: string;
  /** me: the person using the screen; them: the other side; event: what happened in between. */
  from: 'me' | 'them' | 'event';
  /** Who wrote it ("Você", "MAID"); events have none. */
  who?: string;
  /** When, as people read it ("09:20"), after the name. */
  time?: string;
  text: string;
  /** The text is Markdown (an agent's answer), shown with its forms. */
  markdown?: boolean;
  /** Still being written: the text says so ("Escrevendo…"). */
  writing?: boolean;
  /** It was not sent: why ("Não enviada: a conexão caiu."). */
  failed?: string;
}

export interface ChatThreadWords {
  /** The button on a failed message. */
  retry?: string;
  /** The link that appears when new messages arrive below the reader. */
  newMessages?: string;
}

export interface ChatThreadProps {
  id: string;
  /** The conversation's name, for screen readers ("Conversa com a MAID"). */
  label: string;
  messages: ChatMessage[];
  /** What goes inside a message, after its text (a ProposalCard), by the message's id. */
  attachments?: Record<string, ReactNode>;
  words?: ChatThreadWords;
  /** Send again was pressed on a failed message. */
  onRetry?: (id: string) => void;
}

/**
 * ChatThread: a conversation, in order, as a log region. New messages keep the end in sight only for
 * someone already there; someone reading above gets a "New messages" link instead. A failed message
 * stays, says why and offers Send again; one being written says so in words.
 */
export function ChatThread({
  id,
  label,
  messages,
  attachments = {},
  words = {},
  onRetry,
}: ChatThreadProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useElementBehavior(ref, 'chat', wireChat);
  const handler = useRef(onRetry);
  handler.current = onRetry;
  useEffect(() => {
    const thread = ref.current;
    if (!thread) return;
    function retry(event: Event): void {
      handler.current?.((event as CustomEvent<{ id: string }>).detail.id);
    }
    thread.addEventListener('feitio-chat-retry', retry);
    return () => thread.removeEventListener('feitio-chat-retry', retry);
  }, []);
  const w = { retry: 'Enviar de novo', newMessages: 'Mensagens novas', ...words };
  return (
    <div className="feitio-chat-thread" id={id} ref={ref}>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the log scrolls, and a keyboard must reach it to scroll it. */}
      <div className="log" role="log" aria-label={label} tabIndex={0}>
        <ol className="messages">
          {messages.map((m) =>
            m.from === 'event' ? (
              <li className="event" id={`${id}-${m.id}`} key={m.id}>
                <p>{m.text}</p>
              </li>
            ) : (
              <li
                className="message"
                id={`${id}-${m.id}`}
                key={m.id}
                data-from={m.from}
                data-status={m.failed ? 'failed' : m.writing ? 'writing' : undefined}
              >
                {(m.who || m.time) && (
                  <span className="who">
                    {m.who}
                    {m.time && (
                      <span className="time">
                        {m.who ? ' · ' : ''}
                        {m.time}
                      </span>
                    )}
                  </span>
                )}
                {m.markdown && !m.writing ? (
                  <div
                    className="text feitio-rich-text"
                    // biome-ignore lint/security/noDangerouslySetInnerHtml: markdownHtml escapes every text and keeps only safe links.
                    dangerouslySetInnerHTML={{ __html: markdownHtml(m.text) }}
                  />
                ) : (
                  <p className="text">{m.text}</p>
                )}
                {attachments[m.id]}
                {m.failed && <p className="why">{m.failed}</p>}
                {m.failed && (
                  <button
                    type="button"
                    className="feitio-button"
                    data-size="small"
                    data-retry={m.id}
                  >
                    {w.retry}
                  </button>
                )}
              </li>
            ),
          )}
        </ol>
        <span className="end" id={`${id}-end`} tabIndex={-1} />
      </div>
      <a className="new feitio-button" data-size="small" href={`#${id}-end`} hidden>
        {w.newMessages}
      </a>
    </div>
  );
}
