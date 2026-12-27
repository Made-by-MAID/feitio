import {
  brokenLinks,
  brokenSummary,
  folderOf,
  lineEndOf,
  MARKDOWN_EDITOR_WORDS,
  type MarkdownChangeDetail,
  type MarkdownEditorWords,
  type MarkdownView,
  markedSourceHtml,
  type Note,
  previewHtml,
} from '@feitio/vanilla/markdown/source';
import { type ReactElement, useRef, useState } from 'react';
import { useElementBehavior } from './actions/use-element-behavior.ts';
import { useElementEvent } from './actions/use-element-event.ts';
import { wireMarkdownEditor } from './actions/wire.ts';

export type { MarkdownEditorWords, MarkdownView, Note };

export interface MarkdownEditorProps {
  id: string;
  /** The text, as the file holds it. The editor owns the text after that: listen with onChange. */
  value?: string;
  /** The name of the hidden field that carries the text in a form. */
  name?: string;
  /** Its name for screen readers, when no visible label (a Label for the id) names it. */
  label?: string;
  describedBy?: string;
  /** The notes "[[" lists and links are checked against. None: no list, nothing marked. */
  notes?: Note[];
  /** The path of the note being written, from the same root as the notes': links are relative to it. */
  path?: string;
  /** The view it opens in. */
  view?: MarkdownView;
  /** The preview's first heading level: "#" is an h2 by default. */
  level?: number;
  /** The field's height, in lines. */
  rows?: number;
  words?: Partial<MarkdownEditorWords>;
  /** The text after each change, byte for byte as it is saved. */
  onChange?: (value: string) => void;
}

/**
 * MarkdownEditor: a note written as the file it is, saved byte for byte. Write, Preview, or both side
 * by side from 1100px. "[[" lists the notes; Enter writes a relative Markdown link, Esc keeps what was
 * typed. A link to no note gets a wavy wine line and is counted, never blocking. Tab writes two
 * spaces; Esc then Tab leaves.
 */
export function MarkdownEditor({
  id,
  value = '',
  name,
  label,
  describedBy,
  notes = [],
  path = '',
  view = 'write',
  level = 2,
  rows = 12,
  words,
  onChange,
}: MarkdownEditorProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useElementBehavior(ref, 'markdown-editor', wireMarkdownEditor);
  useElementEvent<MarkdownChangeDetail>(ref, 'feitio-markdown-change', (detail) =>
    onChange?.(detail.value),
  );
  // Where it starts: the behavior owns the text, the view and the marks after that.
  const [start] = useState({ value, view });
  const said = { ...MARKDOWN_EDITOR_WORDS, ...words };
  const text = start.value.replace(/\r\n?/g, '\n');
  const broken = brokenLinks(text, notes, path);
  const views: [MarkdownView, string][] = [
    ['write', said.write],
    ['preview', said.preview],
    ['side', said.side],
  ];
  return (
    <div
      className="feitio-markdown-editor"
      ref={ref}
      data-view={start.view}
      data-path={path || undefined}
      data-level={level}
      data-line-end={lineEndOf(start.value) === '\r\n' ? 'crlf' : undefined}
      data-broken-one={said.brokenOne}
      data-broken-many={said.brokenMany}
      data-pick-one={said.pickOne}
      data-pick-count={said.pickCount}
      data-pick-nothing={said.pickNothing}
      data-pick-hint={said.pickHint}
    >
      <div className="bar">
        {/* biome-ignore lint/a11y/useSemanticElements: a group of toggle buttons, not a form. */}
        <div className="views" role="group" aria-label={said.view}>
          {views.map(([v, word]) => (
            <button
              key={v}
              type="button"
              data-view={v}
              aria-pressed={v === start.view}
              aria-controls={`${id}-panes`}
            >
              {word}
            </button>
          ))}
        </div>
        <span className="kind">{said.kind}</span>
      </div>
      <div className="panes" id={`${id}-panes`}>
        <div className="write">
          <div
            className="marks"
            aria-hidden="true"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: markedSourceHtml escapes the text; it only adds marks.
            dangerouslySetInnerHTML={{ __html: markedSourceHtml(text, broken) }}
          />
          <textarea
            id={id}
            className="source"
            rows={rows}
            spellCheck="false"
            autoCapitalize="off"
            aria-label={label}
            aria-describedby={[describedBy, `${id}-broken`].filter(Boolean).join(' ')}
            aria-autocomplete={notes.length ? 'list' : undefined}
            aria-controls={notes.length ? `${id}-notes` : undefined}
            defaultValue={start.value}
          />
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a named scrolling area inside the editor; a section is no better. */}
        <div
          className="preview feitio-rich-text"
          role="region"
          aria-label={said.preview}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the preview scrolls, so the keyboard reaches it.
          tabIndex={0}
          // biome-ignore lint/security/noDangerouslySetInnerHtml: previewHtml escapes every text and keeps only safe links.
          dangerouslySetInnerHTML={{ __html: previewHtml(start.value, notes, path, level) }}
        />
      </div>
      <p className="broken" id={`${id}-broken`} aria-live="polite">
        {brokenSummary(broken, said.brokenOne, said.brokenMany)}
      </p>
      {notes.length > 0 && (
        <div className="pick" hidden>
          <div className="options" role="listbox" id={`${id}-notes`} aria-label={said.notes}>
            {notes.map((note, i) => (
              <div
                key={note.path}
                role="option"
                tabIndex={-1}
                id={`${id}-note-${i}`}
                aria-selected="false"
                data-name={note.name}
                data-path={note.path}
              >
                <span className="name">{note.name}</span>
                <span className="folder">{folderOf(note.path) || '/'}</span>
              </div>
            ))}
          </div>
          <p className="note" role="status" />
        </div>
      )}
      {name && <input type="hidden" name={name} defaultValue={start.value} />}
    </div>
  );
}
