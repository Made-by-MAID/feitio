import type { ReactElement } from 'react';
import { Button } from './Button.tsx';
import { ProgressBar } from './ProgressBar.tsx';
import { Thumbnail } from './Thumbnail.tsx';

export interface Attachment {
  id: string;
  name: string;
  src?: string;
  type?: string;
  /** Opens the file: the name becomes a link. */
  href?: string;
  /** What it is and how big, in words: "1080 × 1350 · 1,8 MB". */
  meta?: string;
  state?: 'uploading' | 'error';
  /** How much is up, 0 to 100, while uploading. */
  progress?: number;
  /** Why it failed, in words. */
  error?: string;
}

export interface AttachmentListProps {
  label: string;
  items: Attachment[];
  removeLabel?: string;
  stopLabel?: string;
  retryLabel?: string;
  uploadingLabel?: string;
  readonly?: boolean;
  onRemove?: (id: string) => void;
  onStop?: (id: string) => void;
  onRetry?: (id: string) => void;
}

const ACTIONS = { uploading: 'stop', error: 'retry', done: 'remove' } as const;

/**
 * AttachmentList: the files attached to something, while they upload and after: each row says what it
 * is, how big and its state in words, with one button (Stop, Try again or Remove).
 */
export function AttachmentList({
  label,
  items,
  removeLabel = 'Remover',
  stopLabel = 'Parar',
  retryLabel = 'Tentar de novo',
  uploadingLabel = 'Enviando',
  readonly = false,
  onRemove,
  onStop,
  onRetry,
}: AttachmentListProps): ReactElement {
  const words = { stop: stopLabel, retry: retryLabel, remove: removeLabel };
  const handlers = { stop: onStop, retry: onRetry, remove: onRemove };
  return (
    <ul className="feitio-attachments" aria-label={label}>
      {items.map((item) => {
        const action = ACTIONS[item.state ?? 'done'];
        return (
          <li key={item.id} data-state={item.state}>
            <Thumbnail name={item.name} src={item.src} type={item.type} size="small" decorative />
            <div className="file">
              {item.href ? (
                <a className="feitio-link name" href={item.href}>
                  {item.name}
                </a>
              ) : (
                <strong className="name">{item.name}</strong>
              )}
              {item.state === 'uploading' && (
                <ProgressBar
                  label={`${uploadingLabel} ${item.name}`}
                  value={item.progress}
                  size="small"
                  hideLabel
                />
              )}
              {item.state === 'error' ? (
                <span className="meta" data-tone="error">
                  {item.error}
                </span>
              ) : (
                item.meta && <span className="meta">{item.meta}</span>
              )}
            </div>
            {!readonly && (
              <Button
                size="small"
                data-action={action}
                value={item.id}
                onClick={() => handlers[action]?.(item.id)}
              >
                {words[action]}
                <span className="feitio-visually-hidden"> {item.name}</span>
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
