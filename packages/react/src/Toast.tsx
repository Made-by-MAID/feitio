import {
  type ReactElement,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { wireToast } from './actions/wire.ts';
import { Icon } from './Icon.tsx';

const icons = { ok: 'check', warn: 'warn', error: 'close', info: 'info' } as const;

export interface ToastProps {
  status?: 'ok' | 'warn' | 'error';
  /** What happened, in a short sentence: "Drafts are ready". */
  title: string;
  /** The page of what happened, the one link it may carry. */
  link?: { href: string; text: string };
  /** Milliseconds until it goes (8000 by default; an error never goes by itself). 0: it stays. */
  timeout?: number;
  id?: string;
  hidden?: boolean;
  closeLabel?: string;
  sprite?: string;
  /** Once it has gone (closed, or its time ran out): take it out of the state that renders it. */
  onClose?: () => void;
  /** The element, for useToasts().show() and close(). */
  ref?: Ref<HTMLDivElement | null>;
  /** The detail: where it is from and the number that matters ("A Mac mini as a server · 3 texts"). */
  children?: ReactNode;
}

/**
 * Toast: a real-time alert about something that happened away from this screen, in a ToastStack.
 * Info, ok and warn go after 8 seconds (the bar shows the time left and stops under the pointer or the
 * focus); an error stays until closed, as role="alert". Rendered in sight inside a ToastStack, it arrives
 * on top; hidden, useToasts().show(element) brings it in.
 */
export function Toast({
  status,
  title,
  link,
  timeout = 8000,
  id,
  hidden,
  closeLabel = 'Fechar o alerta',
  sprite,
  onClose,
  ref,
  children,
}: ToastProps): ReactElement {
  const own = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => own.current as HTMLDivElement, []);
  useElementBehavior(own, 'toast', wireToast);
  useEffect(() => {
    const element = own.current;
    if (!element || !onClose) return;
    element.addEventListener('feitio-toast-close', onClose);
    return () => element.removeEventListener('feitio-toast-close', onClose);
  }, [onClose]);
  const timed = status !== 'error' && timeout > 0;
  const text = children !== undefined && children !== null && children !== false;
  return (
    <div
      className="feitio-toast"
      data-status={status}
      id={id}
      role={status === 'error' ? 'alert' : undefined}
      data-timeout={timed ? timeout : undefined}
      hidden={hidden}
      ref={own}
    >
      <Icon name={icons[status ?? 'info']} sprite={sprite} />
      <div className="body">
        <strong>{title}</strong>
        {text && <p>{children}</p>}
        {link && (
          <a className="feitio-link" href={link.href}>
            {link.text}
          </a>
        )}
      </div>
      <button type="button" className="close" aria-label={closeLabel}>
        <Icon name="close" sprite={sprite} />
      </button>
      {timed && <span className="timer" aria-hidden="true" />}
    </div>
  );
}
