import { markdownHtml } from '@feitio/vanilla/text/source';
import { type ReactElement, useEffect, useRef, useState } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { wireRichText } from './actions/wire.ts';

export interface RichTextEditorWords {
  /** The toolbar's name. */
  tools?: string;
  bold?: string;
  italic?: string;
  list?: string;
  link?: string;
  /** The link field's label, and its two buttons. */
  address?: string;
  apply?: string;
  cancel?: string;
}

export interface RichTextEditorProps {
  id: string;
  /** The text it starts with, as Markdown. The editor owns the text after that: listen with onChange. */
  defaultValue?: string;
  /** The name of the hidden field that carries the Markdown in a form. */
  name?: string;
  /** Its name for screen readers, when no visible text names it (then use labelledBy). */
  label?: string;
  /** The id of the visible text that names it (a Label with an id). */
  labelledBy?: string;
  describedBy?: string;
  placeholder?: string;
  invalid?: boolean;
  /** The words of the tools and of the link field (Portuguese by default). */
  words?: RichTextEditorWords;
  /** The text changed: here it is, as Markdown. */
  onChange?: (markdown: string) => void;
}

/**
 * RichTextEditor: writing with a little form (bold, italic, lists, links), kept as Markdown. The tools
 * are words; Ctrl or Cmd with B, I and K work too, and pasting keeps only the forms it knows.
 */
export function RichTextEditor({
  id,
  defaultValue = '',
  name,
  label,
  labelledBy,
  describedBy,
  placeholder,
  invalid,
  words = {},
  onChange,
}: RichTextEditorProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useElementBehavior(ref, 'rich-text', wireRichText);
  const handler = useRef(onChange);
  handler.current = onChange;
  useEffect(() => {
    const editor = ref.current;
    if (!editor) return;
    function change(event: Event): void {
      handler.current?.((event as CustomEvent<{ markdown: string }>).detail.markdown);
    }
    editor.addEventListener('feitio-rich-text-change', change);
    return () => editor.removeEventListener('feitio-rich-text-change', change);
  }, []);
  // The browser owns the area once it is on screen: React writes its HTML once and never again.
  const [html] = useState(() => markdownHtml(defaultValue));
  const w = {
    tools: 'Ferramentas de texto',
    bold: 'Negrito',
    italic: 'Itálico',
    list: 'Lista',
    link: 'Link',
    address: 'Endereço do link',
    apply: 'Pôr o link',
    cancel: 'Cancelar',
    ...words,
  };
  return (
    <div className="feitio-rich-text-editor" id={id} ref={ref}>
      <div className="tools" role="toolbar" aria-label={w.tools} aria-controls={`${id}-area`}>
        <button
          type="button"
          data-tool="bold"
          aria-pressed="false"
          aria-keyshortcuts="Control+B Meta+B"
        >
          {w.bold}
        </button>
        <button
          type="button"
          data-tool="italic"
          aria-pressed="false"
          aria-keyshortcuts="Control+I Meta+I"
          tabIndex={-1}
        >
          {w.italic}
        </button>
        <button type="button" data-tool="list" aria-pressed="false" tabIndex={-1}>
          {w.list}
        </button>
        <button
          type="button"
          data-tool="link"
          aria-pressed="false"
          aria-keyshortcuts="Control+K Meta+K"
          tabIndex={-1}
        >
          {w.link}
        </button>
      </div>
      <div className="link-field" hidden>
        <label className="feitio-label" htmlFor={`${id}-href`}>
          {w.address}
        </label>
        <input
          className="feitio-input"
          type="url"
          id={`${id}-href`}
          inputMode="url"
          autoComplete="off"
        />
        <button type="button" className="feitio-button" data-size="small" data-link="apply">
          {w.apply}
        </button>
        <button type="button" className="feitio-button" data-size="small" data-link="cancel">
          {w.cancel}
        </button>
      </div>
      {/* biome-ignore lint/a11y/useFocusableInteractive: contenteditable makes it focusable. */}
      {/* biome-ignore lint/a11y/useSemanticElements: a textarea cannot hold bold, lists and links. */}
      <div
        className="area feitio-rich-text"
        id={`${id}-area`}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid ? 'true' : undefined}
        aria-placeholder={placeholder}
        data-placeholder={placeholder}
        data-empty={html ? undefined : ''}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: markdownHtml escapes every text and keeps only safe links.
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {name && <input type="hidden" name={name} defaultValue={defaultValue} />}
    </div>
  );
}
