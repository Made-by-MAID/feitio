import { type ReactElement, useEffect, useRef } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { wireChat } from './actions/wire.ts';

export interface ChatComposerWords {
  /** Under the field: how to send. */
  hint?: string;
  send?: string;
  /** In place of the hint while sending. */
  sending?: string;
}

export interface ChatComposerProps {
  id: string;
  /** The field's name for screen readers ("Mensagem para a MAID"). */
  label: string;
  placeholder?: string;
  /** The field's name in a form. */
  name?: string;
  /** The text it starts with (an unsent draft kept from before comes back on its own). */
  defaultValue?: string;
  /** Off: why the person cannot write, and the way back (a link). */
  off?: { reason: string; action?: { text: string; href: string } };
  words?: ChatComposerWords;
  /**
   * Send the text. While it runs the composer keeps the text, read-only, with "Enviando…"; when it
   * resolves the field empties, and when it throws or rejects the text stays for another try.
   */
  onSend?: (text: string) => unknown;
}

/**
 * ChatComposer: where the person writes to the other side of a ChatThread. Enter sends, Shift+Enter
 * breaks the line; Send is orange only while there is text, and the unsent text survives a reload.
 */
export function ChatComposer({
  id,
  label,
  placeholder,
  name,
  defaultValue = '',
  off,
  words = {},
  onSend,
}: ChatComposerProps): ReactElement {
  const ref = useRef<HTMLFormElement & HTMLDivElement>(null);
  useElementBehavior(ref, 'chat', wireChat);
  const handler = useRef(onSend);
  handler.current = onSend;
  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    function send(event: Event): void {
      const { text, done, fail } = (
        event as CustomEvent<{ text: string; done: () => void; fail: () => void }>
      ).detail;
      Promise.resolve()
        .then(() => handler.current?.(text))
        .then(done, fail);
    }
    form.addEventListener('feitio-chat-send', send);
    return () => form.removeEventListener('feitio-chat-send', send);
  }, []);
  const w = {
    hint: 'Enter envia · Shift+Enter quebra a linha',
    send: 'Enviar',
    sending: 'Enviando…',
    ...words,
  };
  if (off)
    return (
      <div className="feitio-chat-composer" id={id} data-state="off" ref={ref}>
        <p className="why">{off.reason}</p>
        {off.action && (
          <div className="row">
            <a className="feitio-button" data-size="small" href={off.action.href}>
              {off.action.text}
            </a>
          </div>
        )}
      </div>
    );
  const ready = defaultValue.trim() !== '';
  return (
    <form className="feitio-chat-composer" id={id} data-sending-label={w.sending} ref={ref}>
      <label className="feitio-visually-hidden" htmlFor={`${id}-text`}>
        {label}
      </label>
      <textarea
        id={`${id}-text`}
        name={name}
        rows={2}
        placeholder={placeholder}
        aria-describedby={`${id}-hint`}
        defaultValue={defaultValue}
      />
      <div className="row">
        <span className="hint" id={`${id}-hint`} aria-live="polite">
          {w.hint}
        </span>
        <button
          type="submit"
          className="feitio-button"
          data-size="small"
          data-variant={ready ? 'primary' : undefined}
          disabled={!ready}
        >
          {w.send}
        </button>
      </div>
    </form>
  );
}
