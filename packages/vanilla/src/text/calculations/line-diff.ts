/** A line of the comparison, with its number on each side: a removed line only has one before, an added line only after. */
export interface DiffLine {
  kind: 'added' | 'removed' | 'same';
  text: string;
  before?: number;
  after?: number;
}

/** Unchanged lines far from any change, folded. */
export interface DiffFold {
  kind: 'fold';
  lines: DiffLine[];
}

function linesOf(text: string): string[] {
  return text === '' ? [] : text.replace(/\r\n?/g, '\n').split('\n');
}

/**
 * Two texts compared line by line through their longest common subsequence: what left, what came in
 * and what stayed, in the text's order. In a swap, the removed line comes before the new one.
 */
export function diffLines(beforeText: string, afterText: string): DiffLine[] {
  const before = linesOf(beforeText);
  const after = linesOf(afterText);
  const width = after.length + 1;
  // common[i * width + j]: the longest common subsequence of before from i and after from j.
  const common = new Uint32Array((before.length + 1) * width);
  for (let i = before.length - 1; i >= 0; i -= 1)
    for (let j = after.length - 1; j >= 0; j -= 1)
      common[i * width + j] =
        before[i] === after[j]
          ? (common[(i + 1) * width + j + 1] ?? 0) + 1
          : Math.max(common[(i + 1) * width + j] ?? 0, common[i * width + j + 1] ?? 0);
  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < before.length || j < after.length) {
    if (i < before.length && j < after.length && before[i] === after[j]) {
      lines.push({ kind: 'same', text: before[i] as string, before: i + 1, after: j + 1 });
      i += 1;
      j += 1;
    } else if (
      j === after.length ||
      (i < before.length && (common[(i + 1) * width + j] ?? 0) >= (common[i * width + j + 1] ?? 0))
    ) {
      lines.push({ kind: 'removed', text: before[i] as string, before: i + 1 });
      i += 1;
    } else {
      lines.push({ kind: 'added', text: after[j] as string, after: j + 1 });
      j += 1;
    }
  }
  return lines;
}

/** Folding a single line saves nothing: the fold would take its place. */
const MIN_FOLD = 2;

/**
 * The unchanged lines far from the changes, folded: `context` lines stay in sight on each side of
 * every change. With no change at all, nothing is folded (the view says the texts are the same).
 */
export function foldLines(lines: DiffLine[], context: number): (DiffLine | DiffFold)[] {
  const parts: (DiffLine | DiffFold)[] = [];
  let start = 0;
  while (start < lines.length) {
    if ((lines[start] as DiffLine).kind !== 'same') {
      parts.push(lines[start] as DiffLine);
      start += 1;
      continue;
    }
    let end = start;
    while (end < lines.length && (lines[end] as DiffLine).kind === 'same') end += 1;
    const keepBefore = start === 0 ? 0 : context;
    const keepAfter = end === lines.length ? 0 : context;
    const run = lines.slice(start, end);
    if (start === 0 && end === lines.length) parts.push(...run);
    else if (run.length - keepBefore - keepAfter < MIN_FOLD) parts.push(...run);
    else {
      parts.push(...run.slice(0, keepBefore));
      parts.push({ kind: 'fold', lines: run.slice(keepBefore, run.length - keepAfter) });
      parts.push(...run.slice(run.length - keepAfter));
    }
    start = end;
  }
  return parts;
}
