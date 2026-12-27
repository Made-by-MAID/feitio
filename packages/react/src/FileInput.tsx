import { fileSize, typesFromAccept } from '@feitio/vanilla/files/source';
import { type ReactElement, useEffect, useRef } from 'react';
import { usePageBehavior } from './actions/use-page-behavior.ts';
import { wireFiles } from './actions/wire.ts';
import { ErrorMessage } from './ErrorMessage.tsx';

export interface FileInputProps {
  id: string;
  label?: string;
  hint?: string;
  button?: string;
  dropLabel?: string;
  accept?: string;
  multiple?: boolean;
  /** The largest file, in bytes. */
  maxSize?: number;
  name?: string;
  disabled?: boolean;
  types?: string;
  typeError?: string;
  sizeError?: string;
  lang?: string;
  sprite?: string;
  /** The files that passed the checks, and the words of the refused ones. */
  onSelect?: (files: File[], refused: string[]) => void;
}

/**
 * FileInput: choose files with the button, or drop them on the area; type and size checked one by
 * one. The good ones reach onSelect; each refused one says its name and why.
 */
export function FileInput({
  id,
  label = 'Solte um arquivo aqui',
  hint,
  button = 'Escolher um arquivo',
  dropLabel = 'Solte para adicionar',
  accept,
  multiple = false,
  maxSize,
  name,
  disabled = false,
  types,
  typeError = '“{name}” não entrou: use {types}.',
  sizeError = '“{name}” não entrou: passa de {size}.',
  lang,
  sprite,
  onSelect,
}: FileInputProps): ReactElement {
  usePageBehavior('feitioFiles', wireFiles);
  const input = useRef<HTMLInputElement>(null);
  const chosen = useRef(onSelect);
  chosen.current = onSelect;
  useEffect(() => {
    const element = input.current;
    if (!element) return;
    function told(event: Event): void {
      const { files, refused } = (event as CustomEvent<{ files: File[]; refused: string[] }>)
        .detail;
      chosen.current?.(files, refused);
    }
    element.addEventListener('feitio-files', told);
    return () => element.removeEventListener('feitio-files', told);
  }, []);
  const describedBy = [`${id}-title`, hint && `${id}-hint`].filter(Boolean).join(' ');
  return (
    <div
      className="feitio-file-input"
      data-types={types ?? typesFromAccept(accept ?? '')}
      data-size={maxSize === undefined ? undefined : fileSize(maxSize, lang)}
      data-max-size={maxSize}
      data-type-error={typeError}
      data-size-error={sizeError}
    >
      <div className="drop">
        <strong className="title" id={`${id}-title`}>
          {label}
        </strong>
        <strong className="over" aria-hidden="true">
          {dropLabel}
        </strong>
        {hint && (
          <span className="hint" id={`${id}-hint`}>
            {hint}
          </span>
        )}
        <input
          ref={input}
          className="feitio-visually-hidden"
          type="file"
          id={id}
          name={name}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-describedby={describedBy}
        />
        <label className="feitio-button" data-size="small" htmlFor={id}>
          {button}
        </label>
      </div>
      <div className="refused" aria-live="assertive" />
      <span className="model" hidden>
        <ErrorMessage sprite={sprite} />
      </span>
    </div>
  );
}
