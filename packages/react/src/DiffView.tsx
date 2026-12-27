import { type DiffLine, diffLines, foldLines } from '@feitio/vanilla/text/source';
import { type ReactElement, useMemo } from 'react';

export interface DiffViewWords {
  /** Heard before a removed line. */
  removed?: string;
  /** Heard before an added line. */
  added?: string;
  /** A fold's words; {n} is how many lines it holds. */
  fold?: string;
  /** Said instead when the two texts are the same. */
  same?: string;
}

export interface DiffViewProps {
  /** The text before: the version in use. */
  before: string;
  /** The text after: the new version. */
  after: string;
  /** The comparison's name, for screen readers ("Changes to the post"). */
  label: string;
  /** How many unchanged lines stay in sight around each change. */
  context?: number;
  words?: DiffViewWords;
}

const SIGNS = { added: '+', removed: '−', same: '' };

function Line({ line, w }: { line: DiffLine; w: Required<DiffViewWords> }): ReactElement {
  return (
    <div className="line" data-kind={line.kind}>
      <span className="n" aria-hidden="true">
        {line.after ?? line.before}
      </span>
      <span className="sign" aria-hidden="true">
        {SIGNS[line.kind]}
      </span>
      {line.kind === 'removed' ? (
        <del className="t">
          <span className="feitio-visually-hidden">{w.removed}: </span>
          {line.text}
        </del>
      ) : line.kind === 'added' ? (
        <ins className="t">
          <span className="feitio-visually-hidden">{w.added}: </span>
          {line.text}
        </ins>
      ) : (
        <span className="t">{line.text}</span>
      )}
    </div>
  );
}

/** A line's key: its kind and its numbers, unique in the comparison. */
function keyOf(line: DiffLine): string {
  return `${line.kind}-${line.before ?? ''}-${line.after ?? ''}`;
}

/**
 * DiffView: what changed between two versions of a text, line by line: what left in wine with "−",
 * what came in moss with "+", the unchanged lines far from a change folded (a click unfolds them).
 */
export function DiffView({
  before,
  after,
  label,
  context = 1,
  words = {},
}: DiffViewProps): ReactElement {
  const w = {
    removed: 'Removida',
    added: 'Acrescentada',
    fold: '{n} linhas sem mudança',
    same: 'Os dois textos são iguais.',
    ...words,
  };
  const lines = useMemo(() => diffLines(before, after), [before, after]);
  if (lines.every((line) => line.kind === 'same'))
    return <p className="feitio-diff-same">{w.same}</p>;
  const parts = foldLines(lines, context);
  return (
    // biome-ignore lint/a11y/useSemanticElements: a named group of lines, not a form's fieldset.
    <div className="feitio-diff" role="group" aria-label={label}>
      {parts.map((part) =>
        part.kind === 'fold' ? (
          <details className="fold" key={`fold-${keyOf(part.lines[0] as DiffLine)}`}>
            <summary>{w.fold.replace('{n}', String(part.lines.length))}</summary>
            {part.lines.map((line) => (
              <Line key={keyOf(line)} line={line} w={w} />
            ))}
          </details>
        ) : (
          <Line key={keyOf(part)} line={part} w={w} />
        ),
      )}
    </div>
  );
}
